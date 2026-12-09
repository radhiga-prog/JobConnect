from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Application, Job

User = get_user_model()


class JobApiTests(APITestCase):
    def setUp(self):
        self.job = Job.objects.create(
            title='Backend Engineer',
            company_name='Northstar',
            location='Toronto',
            employment_type=Job.EmploymentType.FULL_TIME,
            description='Build and maintain APIs.',
        )

    def test_job_search_filters_by_title_and_location(self):
        Job.objects.create(
            title='Visual Designer',
            company_name='Northstar',
            location='Montreal',
            description='Design thoughtful products.',
        )

        response = self.client.get('/api/jobs/?search=backend&location=Toronto')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([job['id'] for job in response.data['results']], [self.job.id])

    def test_signed_in_user_can_apply_once(self):
        user = User.objects.create_user(username='jobseeker', password='Safe-password-351!')
        self.client.force_authenticate(user=user)

        first_response = self.client.post('/api/applications/', {'job_id': self.job.id}, format='json')
        duplicate_response = self.client.post('/api/applications/', {'job_id': self.job.id}, format='json')

        self.assertEqual(first_response.status_code, 201)
        self.assertEqual(first_response.data['status'], Application.Status.PENDING)
        self.assertEqual(duplicate_response.status_code, 400)
        self.assertEqual(Application.objects.filter(user=user, job=self.job).count(), 1)

    def test_application_status_can_only_be_changed_by_admin(self):
        user = User.objects.create_user(username='applicant', password='Safe-password-351!')
        application = Application.objects.create(user=user, job=self.job)
        self.client.force_authenticate(user=user)

        forbidden_response = self.client.patch(
            f'/api/applications/{application.id}/',
            {'status': Application.Status.REVIEWED},
            format='json',
        )
        self.assertEqual(forbidden_response.status_code, 403)

        admin = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='Admin-password-261!',
        )
        self.client.force_authenticate(user=admin)
        allowed_response = self.client.patch(
            f'/api/applications/{application.id}/',
            {'status': Application.Status.REVIEWED},
            format='json',
        )

        self.assertEqual(allowed_response.status_code, 200)
        application.refresh_from_db()
        self.assertEqual(application.status, Application.Status.REVIEWED)

    def test_only_admin_can_manage_jobs(self):
        user = User.objects.create_user(username='member', password='Safe-password-351!')
        self.client.force_authenticate(user=user)
        response = self.client.post('/api/jobs/', {
            'title': 'Designer',
            'company_name': 'Northstar',
            'location': 'Toronto',
            'employment_type': 'Full-time',
            'description': 'Design products.',
        }, format='json')

        self.assertEqual(response.status_code, 403)

    def test_admin_can_create_update_and_delete_jobs(self):
        admin = User.objects.create_superuser(
            username='employer',
            email='employer@example.com',
            password='Admin-password-261!',
        )
        self.client.force_authenticate(user=admin)
        create_response = self.client.post('/api/jobs/', {
            'title': 'Product Designer',
            'company_name': 'Northstar',
            'location': 'Toronto',
            'employment_type': 'Full-time',
            'description': 'Design useful products.',
        }, format='json')

        self.assertEqual(create_response.status_code, 201)
        job_id = create_response.data['id']
        update_response = self.client.patch(
            f'/api/jobs/{job_id}/',
            {'is_featured': True},
            format='json',
        )
        self.assertEqual(update_response.status_code, 200)
        self.assertTrue(update_response.data['is_featured'])

        delete_response = self.client.delete(f'/api/jobs/{job_id}/')
        self.assertEqual(delete_response.status_code, 204)
        self.assertFalse(Job.objects.filter(pk=job_id).exists())
