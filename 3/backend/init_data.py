import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'blog_project.settings')
django.setup()

from django.contrib.auth import get_user_model

User = get_user_model()

if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@blog.com', 'admin123')
    print('Superuser "admin" created successfully!')
else:
    print('Superuser "admin" already exists.')

from blog.models import Category, Tag

if not Category.objects.exists():
    categories = [
        ('技术', '技术相关文章'),
        ('生活', '生活随笔'),
        ('教程', '技术教程'),
    ]
    for name, desc in categories:
        Category.objects.create(name=name, description=desc)
    print(f'Created {len(categories)} categories.')

if not Tag.objects.exists():
    tags = ['Python', 'Django', 'Vue', 'JavaScript', '前端', '后端', '数据库']
    for name in tags:
        Tag.objects.create(name=name)
    print(f'Created {len(tags)} tags.')
