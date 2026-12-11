from rest_framework.routers import DefaultRouter

from .views import ApplicationViewSet, JobViewSet, NotificationViewSet

router = DefaultRouter()
router.register('jobs', JobViewSet, basename='job')
router.register('applications', ApplicationViewSet, basename='application')
router.register('notifications', NotificationViewSet, basename='notification')

urlpatterns = router.urls
