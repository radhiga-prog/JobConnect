
from django.db.models import Q
from django.contrib.auth import get_user_model

from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from accounts.models import CompanyProfile

from .models import Application, Job, Notification
from .serializers import (
    ApplicationSerializer,
    JobSerializer,
    NotificationSerializer,
)


# ---------------------------------
# ADMIN AND COMPANY PERMISSIONS
# ---------------------------------

def is_designated_admin(user):
    return (
        user.is_authenticated
        and user.email.strip().lower() == 'radhiga@gmail.com'
        and user.is_staff
        and user.is_superuser
    )


class IsDesignatedAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return is_designated_admin(request.user)


class IsCompanyOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user

        return (
            is_designated_admin(user)
            or (
                user.is_authenticated
                and CompanyProfile.objects.filter(user=user).exists()
            )
        )


class IsCompanyAccount(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user

        return (
            user.is_authenticated
            and CompanyProfile.objects.filter(user=user).exists()
        )


# ---------------------------------
# JOB PAGINATION
# ---------------------------------

class JobPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'limit'
    max_page_size = 50


# ---------------------------------
# JOB VIEWSET
# ---------------------------------

class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_queryset(self):
        queryset = Job.objects.all()
        user = self.request.user

        if is_designated_admin(user):
            pass

        elif user.is_authenticated:
            company = getattr(user, 'company_profile', None)

            if self.action in (
                'my_jobs',
                'update',
                'partial_update',
                'destroy',
            ):
                if company is None:
                    return queryset.none()

                queryset = queryset.filter(company=company)

            else:
                queryset = queryset.filter(is_active=True)

        else:
            queryset = queryset.filter(is_active=True)

        search = self.request.query_params.get(
            'search', ''
        ).strip()

        location = self.request.query_params.get(
            'location', ''
        ).strip()

        employment_type = self.request.query_params.get(
            'employment_type', ''
        ).strip()

        featured = self.request.query_params.get(
            'featured', ''
        ).lower()

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(company_name__icontains=search)
                | Q(description__icontains=search)
            )

        if location:
            queryset = queryset.filter(
                location__icontains=location
            )

        if employment_type:
            queryset = queryset.filter(
                employment_type__iexact=employment_type
            )

        if featured in ('true', '1', 'yes'):
            queryset = queryset.filter(is_featured=True)

        return queryset

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return (permissions.AllowAny(),)

        if self.action == 'my_jobs':
            return (IsCompanyAccount(),)

        if self.action == 'create':
            return (IsCompanyAccount(),)

        if self.action in (
            'update',
            'partial_update',
            'destroy',
        ):
            return (IsCompanyOrAdmin(),)

        return (permissions.IsAuthenticated(),)

    def perform_create(self, serializer):
        company = getattr(
            self.request.user,
            'company_profile',
            None
        )

        if company is None:
            raise PermissionDenied(
                'Company account required.'
            )

        if not company.is_approved:
            raise PermissionDenied(
                'Company approval is pending.'
            )

        serializer.save(
            company=company,
            company_name=company.company_name
        )

    @action(detail=False, methods=['get'])
    def my_jobs(self, request):
        company = getattr(
            request.user,
            'company_profile',
            None
        )

        if company is None:
            raise PermissionDenied(
                'Company account required.'
            )

        if not company.is_approved:
            raise PermissionDenied(
                'Company approval is pending.'
            )

        jobs = Job.objects.filter(company=company)

        page = self.paginate_queryset(jobs)

        if page is not None:
            serializer = self.get_serializer(
                page,
                many=True
            )
            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            jobs,
            many=True
        )

        return Response(serializer.data)


# ---------------------------------
# APPLICATION VIEWSET
# ---------------------------------

class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer

    def get_queryset(self):
        queryset = Application.objects.select_related(
            'job',
            'user',
            'job__company'
        )

        user = self.request.user

        # Admin: all applications
        if is_designated_admin(user):
            return queryset

        # Company: only its own applicants
        company = getattr(
            user,
            'company_profile',
            None
        )

        if company is not None:
            return queryset.filter(
                Q(job__company=company)
                | Q(
                    job__company__isnull=True,
                    job__company_name__iexact=company.company_name
                )
            )

        # Job Seeker: own applications
        return queryset.filter(user=user)

    def get_permissions(self):
        if self.action in (
            'update',
            'partial_update',
        ):
            return (IsCompanyOrAdmin(),)

        if self.action == 'destroy':
            return (IsDesignatedAdmin(),)

        return (permissions.IsAuthenticated(),)

    def perform_create(self, serializer):
        application = serializer.save(
            user=self.request.user
        )

        job = application.job
        company = job.company

        if company is None and job.company_name:
            company = CompanyProfile.objects.filter(
                company_name__iexact=job.company_name
            ).first()

        # Company notification
        if company is not None:
            Notification.objects.create(
                recipient=company.user,
                application=application,
                message=(
                    f"{application.user.username} applied for "
                    f"{job.title}"
                )
            )

        # Admin notification
        admin_users = get_user_model().objects.filter(
            email__iexact='radhiga@gmail.com',
            is_staff=True,
            is_superuser=True,
            is_active=True
        )

        for admin_user in admin_users:
            Notification.objects.create(
                recipient=admin_user,
                application=application,
                message=(
                    f"New application received from "
                    f"{application.user.username} "
                    f"for {job.title}"
                )
            )


# ---------------------------------
# NOTIFICATION VIEWSET
# ---------------------------------

class NotificationViewSet(
    viewsets.ReadOnlyModelViewSet
):
    serializer_class = NotificationSerializer
    permission_classes = (
        permissions.IsAuthenticated,
    )

    def get_queryset(self):
        user = self.request.user

        is_admin = is_designated_admin(user)

        company = getattr(
            user,
            'company_profile',
            None
        )

        if not is_admin and company is None:
            return Notification.objects.none()

        return Notification.objects.filter(
            recipient=user
        ).select_related(
            'application',
            'application__user',
            'application__job'
        )

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notification = self.get_object()

        notification.is_read = True

        notification.save(
            update_fields=['is_read']
        )

        return Response({
            'message': 'Notification marked as read.'
        })
