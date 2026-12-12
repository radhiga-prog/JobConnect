from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    ProfileView,
    RegisterView,
    CompanyRegisterView,
    CompanyDetailsView,
    CompanyListView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='account-register'),
    path('company/register/', CompanyRegisterView.as_view(), name='company-register'),
    path('company/profile/', CompanyDetailsView.as_view(), name='company-profile'),
    path('companies/', CompanyListView.as_view(), name='company-list'),
    path('login/', LoginView.as_view(), name='account-login'),
    path('profile/', ProfileView.as_view(), name='account-profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
]
