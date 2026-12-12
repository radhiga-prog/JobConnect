from django.contrib import admin
from .models import Profile, CompanyProfile

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'phone', 'location')


@admin.register(CompanyProfile)
class CompanyProfileAdmin(admin.ModelAdmin):
    list_display = (
        'company_name',
        'user',
        'location',
        'is_approved',
    )
    list_filter = ('is_approved',)
    search_fields = ('company_name', 'user__username', 'user__email')