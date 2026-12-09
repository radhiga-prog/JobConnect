from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from .models import Profile

User = get_user_model()


class AccountApiTests(APITestCase):
    def test_registration_hashes_password_and_creates_profile(self):
        response = self.client.post('/api/accounts/register/', {
            'username': 'sam',
            'email': 'sam@example.com',
            'password': 'Strong-pass-935!',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email='sam@example.com')
        self.assertTrue(user.check_password('Strong-pass-935!'))
        self.assertTrue(Profile.objects.filter(user=user).exists())
        self.assertNotIn('password', response.data)

    def test_login_returns_jwt_and_user_profile(self):
        User.objects.create_user(
            username='riley',
            email='riley@example.com',
            password='Another-strong-824!',
        )

        response = self.client.post('/api/accounts/login/', {
            'email': 'RILEY@example.com',
            'password': 'Another-strong-824!',
        }, format='json')

        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], 'riley@example.com')

    def test_profile_update_saves_account_and_profile_fields(self):
        user = User.objects.create_user(
            username='alex',
            email='alex@example.com',
            password='Safe-password-351!',
        )
        self.client.force_authenticate(user=user)

        response = self.client.patch('/api/accounts/profile/', {
            'first_name': 'Alex',
            'location': 'Toronto',
            'headline': 'Product designer',
        }, format='json')

        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertEqual(user.first_name, 'Alex')
        self.assertEqual(user.profile.location, 'Toronto')
        self.assertEqual(user.profile.headline, 'Product designer')
