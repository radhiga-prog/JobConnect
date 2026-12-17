import logging

from django.contrib.auth import get_user_model

from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import NotFound

from rest_framework_simplejwt.tokens import RefreshToken

from .models import Profile, CompanyProfile
from .serializers import (
    LoginSerializer,
    ProfileSerializer,
    RegisterSerializer,
    CompanyRegisterSerializer,
    CompanyProfileSerializer,
)

logger = logging.getLogger(__name__)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = RegisterSerializer


class CompanyRegisterView(generics.CreateAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = CompanyRegisterSerializer


class LoginView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']

        try:
            profile, created = Profile.objects.get_or_create(
                user=user
            )

            is_company = CompanyProfile.objects.filter(
                user=user
            ).exists()

            # Only the designated admin account
            is_admin = (
                user.email.strip().lower() == 'radhiga@gmail.com'
                and user.is_staff
                and user.is_superuser
            )

            refresh = RefreshToken.for_user(user)

            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    **ProfileSerializer(profile).data,
                    'username': user.username,
                    'email': user.email,
                    'is_staff': user.is_staff,
                    'is_superuser': user.is_superuser,
                    'is_admin': is_admin,
                    'is_company': is_company,
                    'role': (
                        'admin' if is_admin
                        else 'company' if is_company
                        else 'jobseeker'
                    ),
                },
            })

        except Exception:
            logger.exception('JobConnect login processing failed')
            raise

class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = ProfileSerializer

    def get_object(self):
        profile, created = Profile.objects.get_or_create(
            user=self.request.user
        )
        return profile

class CompanyDetailsView(generics.RetrieveUpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = CompanyProfileSerializer

    def get_object(self):
        company = CompanyProfile.objects.filter(
            user=self.request.user
        ).first()

        if company is None:
            raise NotFound('Company profile not found.')

        return company


class CompanyListView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = CompanyProfileSerializer

    def get_queryset(self):
        return CompanyProfile.objects.filter(
            is_approved=True
        )
