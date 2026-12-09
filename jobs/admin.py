from django.contrib import admin

from .models import Application, Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ('title', 'company_name', 'location', 'employment_type', 'is_featured', 'is_active', 'created_at')
    list_filter = ('employment_type', 'is_featured', 'is_active')
    search_fields = ('title', 'company_name', 'location')
    ordering = ('-created_at',)


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ('job', 'user', 'status', 'created_at', 'updated_at')
    list_filter = ('status', 'created_at')
    search_fields = ('job__title', 'job__company_name', 'user__username', 'user__email')
    readonly_fields = ('user', 'job', 'created_at', 'updated_at')
