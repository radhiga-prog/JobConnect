
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Application, Job, Notification

User = get_user_model()


class JobSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(
        required=False,
        read_only=True
    )

    class Meta:
        model = Job
        fields = (
            'id',
            'title',
            'company_name',
            'location',
            'employment_type',
            'salary_range',
            'description',
            'requirements',
            'is_featured',
            'is_active',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )


class ApplicationUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')
        read_only_fields = fields


class ApplicationSerializer(serializers.ModelSerializer):
    user = ApplicationUserSerializer(read_only=True)
    job = JobSerializer(read_only=True)

    job_id = serializers.PrimaryKeyRelatedField(
        queryset=Job.objects.filter(is_active=True),
        source='job',
        write_only=True,
    )

    class Meta:
        model = Application
        fields = (
            'id',
            'user',
            'job',
            'job_id',
            'status',
            'created_at',
            'updated_at',
        )
        read_only_fields = (
            'id',
            'user',
            'job',
            'created_at',
            'updated_at',
        )

    def validate_job_id(self, job):
        request = self.context['request']

        if self.instance is None and Application.objects.filter(
            user=request.user,
            job=job
        ).exists():
            raise serializers.ValidationError(
                'You have already applied for this job.'
            )

        return job

    def validate(self, attrs):
        if self.instance is None and 'status' in self.initial_data:
            raise serializers.ValidationError({
                'status': 'Application status is assigned by the employer.'
            })

        return attrs


class NotificationSerializer(serializers.ModelSerializer):
    application = ApplicationSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = (
            'id',
            'message',
            'application',
            'is_read',
            'created_at',
        )
        read_only_fields = fields
