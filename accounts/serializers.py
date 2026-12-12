from django.contrib.auth import get_user_model, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .models import Profile, CompanyProfile

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password')

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return value

    def validate(self, attrs):
        candidate = User(
            username=attrs.get('username'),
            email=attrs.get('email')
        )
        try:
            password_validation.validate_password(
                attrs['password'], user=candidate
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError(
                {'password': error.messages}
            ) from error
        return attrs

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        Profile.objects.get_or_create(user=user)
        return user


class CompanyRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    company_name = serializers.CharField(max_length=180)
    description = serializers.CharField(required=False, allow_blank=True)
    website = serializers.URLField(required=False, allow_blank=True)
    location = serializers.CharField(max_length=150)

    class Meta:
        model = User
        fields = (
            'username',
            'email',
            'password',
            'company_name',
            'description',
            'website',
            'location',
        )

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return value

    def validate(self, attrs):
        candidate = User(
            username=attrs.get('username'),
            email=attrs.get('email')
        )
        try:
            password_validation.validate_password(
                attrs['password'], user=candidate
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError(
                {'password': error.messages}
            ) from error
        return attrs

    def create(self, validated_data):
        company_data = {
            'company_name': validated_data.pop('company_name'),
            'description': validated_data.pop('description', ''),
            'website': validated_data.pop('website', ''),
            'location': validated_data.pop('location'),
        }

        user = User.objects.create_user(**validated_data)
        CompanyProfile.objects.create(user=user, **company_data)
        return user

    def to_representation(self, instance):
        company = instance.company_profile
        return {
            'id': instance.id,
            'username': instance.username,
            'email': instance.email,
            'company_name': company.company_name,
            'description': company.description,
            'website': company.website,
            'location': company.location,
            'is_approved': company.is_approved,
        }


class CompanyProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = CompanyProfile
        fields = (
            'id',
            'username',
            'email',
            'company_name',
            'description',
            'website',
            'location',
            'is_approved',
            'created_at',
        )
        read_only_fields = ('id', 'is_approved', 'created_at')


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        user = User.objects.filter(email__iexact=email).first()

        if user is None or not user.is_active or not user.check_password(attrs['password']):
            raise serializers.ValidationError(
                {'detail': 'Invalid email or password.'}
            )

        attrs['user'] = user
        return attrs


class ProfileSerializer(serializers.ModelSerializer):
    phone = serializers.CharField(
        source='profile.phone', required=False,
        allow_blank=True, max_length=30
    )
    location = serializers.CharField(
        source='profile.location', required=False,
        allow_blank=True, max_length=150
    )
    headline = serializers.CharField(
        source='profile.headline', required=False,
        allow_blank=True, max_length=200
    )

    class Meta:
        model = User
        fields = (
            'username', 'email', 'first_name', 'last_name',
            'phone', 'location', 'headline'
        )

    def to_representation(self, instance):
        Profile.objects.get_or_create(user=instance)
        return super().to_representation(instance)

    def validate_email(self, value):
        normalized_email = value.strip().lower()
        users = User.objects.filter(
            email__iexact=normalized_email
        ).exclude(pk=self.instance.pk)

        if users.exists():
            raise serializers.ValidationError(
                'An account with this email already exists.'
            )
        return normalized_email

    def update(self, instance, validated_data):
        profile_data = validated_data.pop('profile', {})

        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()

        profile, _ = Profile.objects.get_or_create(user=instance)

        for field, value in profile_data.items():
            setattr(profile, field, value)

        if profile_data:
            profile.save()

        return instance
