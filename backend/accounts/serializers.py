from django.contrib.auth import get_user_model, password_validation
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers

from .models import Profile, CompanyProfile

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[password_validation.validate_password]
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        Profile.objects.get_or_create(user=user)
        return user


class CompanyRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[password_validation.validate_password]
    )
    company_name = serializers.CharField(write_only=True)
    description = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True
    )
    website = serializers.URLField(
        write_only=True,
        required=False,
        allow_blank=True
    )
    location = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'company_name',
            'description',
            'website',
            'location',
        ]

    def create(self, validated_data):
        password = validated_data.pop('password')
        company_name = validated_data.pop('company_name')
        description = validated_data.pop('description', '')
        website = validated_data.pop('website', '')
        location = validated_data.pop('location', '')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        CompanyProfile.objects.create(
            user=user,
            company_name=company_name,
            description=description,
            website=website,
            location=location
        )

        return user


class CompanyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyProfile
        fields = [
            'id',
            'company_name',
            'description',
            'website',
            'location',
            'is_approved',
            'created_at',
        ]
        read_only_fields = ['id', 'is_approved', 'created_at']

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    username = serializers.CharField(required=False)
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        from django.contrib.auth import authenticate

        email = attrs.get('email')
        username = attrs.get('username')
        password = attrs.get('password')

        if email:
            user_obj = User.objects.filter(
                email__iexact=email
            ).first()
        elif username:
            user_obj = User.objects.filter(
                username__iexact=username
            ).first()
        else:
            raise serializers.ValidationError({
                'email': 'Email address is required.'
            })

        if not user_obj:
            raise serializers.ValidationError({
                'email': 'Invalid email or password.'
            })

        user = authenticate(
            username=user_obj.get_username(),
            password=password
        )

        if not user:
            raise serializers.ValidationError({
                'email': 'Invalid email or password.'
            })

        attrs['user'] = user
        return attrs


class ProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(
        source='user.first_name',
        required=False,
        allow_blank=True
    )

    last_name = serializers.CharField(
        source='user.last_name',
        required=False,
        allow_blank=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Profile
        fields = '__all__'
        read_only_fields = ['user']

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})

        for field, value in user_data.items():
            setattr(instance.user, field, value)

        if user_data:
            instance.user.save()

        return super().update(instance, validated_data)
