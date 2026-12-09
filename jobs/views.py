from django.db.models import Q
from rest_framework import permissions, viewsets
from rest_framework.pagination import PageNumberPagination

from .models import Application, Job
from .serializers import ApplicationSerializer, JobSerializer


class JobPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'limit'
    max_page_size = 50


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_queryset(self):
        queryset = Job.objects.all()
        if not self.request.user.is_staff:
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
        return (permissions.IsAdminUser(),)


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
        serializer.save(user=self.request.user)
