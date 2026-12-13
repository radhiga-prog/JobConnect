from django.db.models import Q
from django.contrib.auth import get_user_model

from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from .models import Application, Job, Notification
from .serializers import (
    ApplicationSerializer,
    JobSerializer,
    NotificationSerializer,
)

User = get_user_model()


class JobPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'limit'
    max_page_size = 50


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_queryset(self):
        queryset = Job.objects.all()

        if self.request.user.is_staff:
            pass
        elif self.request.user.is_authenticated:
            company = getattr(self.request.user, 'company_profile', None)

            if self.action == 'my_jobs':
                queryset = queryset.filter(company=company)
            elif self.action in ('update', 'partial_update', 'destroy'):
                queryset = queryset.filter(company=company)
            else:
                queryset = queryset.filter(is_active=True)
        else:
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get('search', '').strip()
        location = self.request.query_params.get('location', '').strip()
        employment_type = self.request.query_params.get('employment_type', '').strip()
        featured = self.request.query_params.get('featured', '').lower()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(company_name__icontains=search)
                | Q(description__icontains=search)
            )

        if location:
            queryset = queryset.filter(location__icontains=location)

        if employment_type:
            queryset = queryset.filter(employment_type__iexact=employment_type)

        if featured in ('true', '1', 'yes'):
            queryset = queryset.filter(is_featured=True)

        return queryset

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return (permissions.AllowAny(),)

        return (permissions.IsAuthenticated(),)

    def perform_create(self, serializer):
        company = getattr(self.request.user, 'company_profile', None)

        if company is None:
            raise PermissionDenied('Company account required.')

        if not company.is_approved:
            raise PermissionDenied('Company approval is pending.')

        serializer.save(
            company=company,
            company_name=company.company_name
        )

    @action(detail=False, methods=['get'])
    def my_jobs(self, request):
        company = getattr(request.user, 'company_profile', None)

        if company is None:
            raise PermissionDenied('Company account required.')

        if not company.is_approved:
            raise PermissionDenied('Company approval is pending.')

        jobs = Job.objects.filter(company=company)

        page = self.paginate_queryset(jobs)

        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(jobs, many=True)
        return Response(serializer.data)


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        queryset = Application.objects.select_related('job', 'user')

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(user=self.request.user)

    def get_permissions(self):
        if self.action in ('update', 'partial_update', 'destroy'):
            return (permissions.IsAdminUser(),)

        return (permissions.IsAuthenticated(),)

    def perform_create(self, serializer):
        application = serializer.save(user=self.request.user)

        admins = User.objects.filter(is_staff=True, is_active=True)

        notifications = [
            Notification(
                recipient=admin,
                application=application,
                message=(
                    f"{application.user.username} applied for "
                    f"{application.job.title} at "
                    f"{application.job.company_name}"
                )
            )
            for admin in admins
        ]

        Notification.objects.bulk_create(notifications)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = (permissions.IsAdminUser,)

    def get_queryset(self):
        return Notification.objects.filter(
            recipient=self.request.user
        ).select_related(
            'application',
            'application__user',
            'application__job'
        )

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notification = self.get_object()
        notification.is_read = True
        notification.save(update_fields=['is_read'])

        return Response({
            'message': 'Notification marked as read.'
        })