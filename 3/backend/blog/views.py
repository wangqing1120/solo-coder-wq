from rest_framework import viewsets, status, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView
from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from .models import Category, Tag, Article, Comment, Like
from .serializers import (
    UserSerializer, UserRegisterSerializer,
    CategorySerializer, TagSerializer,
    ArticleListSerializer, ArticleDetailSerializer, ArticleCreateUpdateSerializer,
    CommentSerializer, CommentCreateSerializer,
)

User = get_user_model()


class RegisterView(CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @me.mapping.patch
    def update_me(self, request):
        user = request.user
        serializer = UserSerializer(user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated], url_path='password/change')
    def change_password(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not old_password or not new_password:
            return Response(
                {'detail': '请提供旧密码和新密码'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not user.check_password(old_password):
            return Response(
                {'detail': '旧密码不正确'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(new_password) < 6:
            return Response(
                {'detail': '新密码长度不能少于6位'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()
        return Response({'detail': '密码修改成功'})


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.annotate(articles_count=Count('articles'))
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class TagViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tag.objects.annotate(articles_count=Count('articles'))
    serializer_class = TagSerializer
    permission_classes = [permissions.AllowAny]


class ArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.all()
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'summary']
    ordering_fields = ['created_at', 'views_count', 'likes_count']

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status', 'published')
        category = self.request.query_params.get('category')
        tag = self.request.query_params.get('tag')
        author = self.request.query_params.get('author')

        if status == 'all' and self.request.user.is_staff:
            pass
        elif status == 'my' and self.request.user.is_authenticated:
            queryset = queryset.filter(author=self.request.user)
        else:
            queryset = queryset.filter(status='published')

        if category:
            queryset = queryset.filter(category__slug=category)
        if tag:
            queryset = queryset.filter(tags__slug=tag)
        if author:
            queryset = queryset.filter(author__username=author)

        return queryset.select_related('author', 'category').prefetch_related('tags')

    def get_serializer_class(self):
        if self.action == 'list':
            return ArticleListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return ArticleCreateUpdateSerializer
        return ArticleDetailSerializer

    def get_permissions(self):
        if self.action in ['create']:
            self.permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['update', 'partial_update', 'destroy']:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views_count += 1
        instance.save(update_fields=['views_count'])

        is_liked = False
        if request.user.is_authenticated:
            is_liked = Like.objects.filter(user=request.user, article=instance).exists()

        serializer = self.get_serializer(instance)
        data = serializer.data
        data['is_liked'] = is_liked
        return Response(data)

    def perform_create(self, serializer):
        serializer.save()

    def perform_update(self, serializer):
        article = serializer.save()
        if article.status == 'published' and not article.published_at:
            article.published_at = timezone.now()
            article.save()

    def destroy(self, request, *args, **kwargs):
        article = self.get_object()
        if not request.user.is_staff and article.author != request.user:
            return Response(
                {'error': '没有权限删除这篇文章'},
                status=status.HTTP_403_FORBIDDEN
            )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        article = self.get_object()
        like, created = Like.objects.get_or_create(user=request.user, article=article)
        if created:
            article.likes_count += 1
            article.save(update_fields=['likes_count'])
            return Response({'liked': True, 'likes_count': article.likes_count})
        else:
            like.delete()
            article.likes_count -= 1
            article.save(update_fields=['likes_count'])
            return Response({'liked': False, 'likes_count': article.likes_count})


class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.filter(status='approved')
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        article_id = self.request.query_params.get('article')
        if article_id:
            queryset = queryset.filter(article_id=article_id, parent__isnull=True)
        return queryset.select_related('author', 'article').prefetch_related('replies')

    def get_serializer_class(self):
        if self.action == 'create':
            return CommentCreateSerializer
        return CommentSerializer

    def get_permissions(self):
        if self.action in ['create']:
            self.permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['destroy']:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        comment = serializer.save()
        article = comment.article
        article.comments_count += 1
        article.save(update_fields=['comments_count'])

    def destroy(self, request, *args, **kwargs):
        comment = self.get_object()
        if not request.user.is_staff and comment.author != request.user:
            return Response(
                {'error': '没有权限删除这条评论'},
                status=status.HTTP_403_FORBIDDEN
            )
        article = comment.article
        article.comments_count -= 1
        article.save(update_fields=['comments_count'])
        return super().destroy(request, *args, **kwargs)


class HotArticlesView(ListAPIView):
    serializer_class = ArticleListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Article.objects.filter(status='published').order_by('-views_count', '-likes_count')[:5]


class ArchiveView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        articles = Article.objects.filter(status='published').dates('created_at', 'month', order='DESC')
        archives = []
        for date in articles:
            month_articles = Article.objects.filter(
                status='published',
                created_at__year=date.year,
                created_at__month=date.month
            ).values('id', 'title', 'slug', 'created_at')
            archives.append({
                'year': date.year,
                'month': date.month,
                'count': len(month_articles),
                'articles': list(month_articles)
            })
        return Response(archives)
