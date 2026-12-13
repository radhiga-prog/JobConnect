from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import CompanyProfile
from .serializers import (
    LoginSerializer,
    ProfileSerializer,
    RegisterSerializer,
    CompanyRegisterSerializer,
    CompanyProfileSerializer,
)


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
        refresh = RefreshToken.for_user(user)

        is_company = CompanyProfile.objects.filter(user=user).exists()

        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                **ProfileSerializer(user).data,
                'is_staff': user.is_staff,
                'is_company': is_company,
                'role': 'company' if is_company else 'jobseeker',
            },
        })



class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = ProfileSerializer

    def get_object(self):
        return self.request.user


class CompanyDetailsView(generics.RetrieveUpdateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = CompanyProfileSerializer

    def get_object(self):
        company = CompanyProfile.objects.filter(
            user=self.request.user
        ).first()

        if company is None:
            from rest_framework.exceptions import NotFound
            raise NotFound('Company profile not found.')

        return company


class CompanyListView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = CompanyProfileSerializer

    def get_queryset(self):
        return CompanyProfile.objects.filter(is_approved=True)
