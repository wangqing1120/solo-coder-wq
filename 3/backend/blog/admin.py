from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Category, Tag, Article, Comment, Like


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'is_staff', 'date_joined']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('额外信息', {'fields': ('avatar', 'bio', 'website')}),
    )
    list_filter = ['is_staff', 'is_active', 'date_joined']
    search_fields = ['username', 'email']


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'articles_count', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name', 'description']

    def articles_count(self, obj):
        return obj.articles.count()
    articles_count.short_description = '文章数'


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'articles_count', 'created_at']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']

    def articles_count(self, obj):
        return obj.articles.count()
    articles_count.short_description = '文章数'


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'category', 'status', 'views_count', 'likes_count', 'comments_count', 'created_at']
    list_filter = ['status', 'category', 'created_at']
    search_fields = ['title', 'content', 'summary']
    prepopulated_fields = {'slug': ('title',)}
    date_hierarchy = 'created_at'
    actions = ['make_published', 'make_pending', 'make_rejected']

    def make_published(self, request, queryset):
        rows_updated = queryset.update(status='published')
        self.message_user(request, f'{rows_updated} 篇文章已发布')
    make_published.short_description = '发布选中的文章'

    def make_pending(self, request, queryset):
        rows_updated = queryset.update(status='pending')
        self.message_user(request, f'{rows_updated} 篇文章已设为待审核')
    make_pending.short_description = '设为待审核'

    def make_rejected(self, request, queryset):
        rows_updated = queryset.update(status='rejected')
        self.message_user(request, f'{rows_updated} 篇文章已被拒绝')
    make_rejected.short_description = '拒绝选中的文章'


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['content', 'author', 'article', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['content', 'author__username', 'article__title']
    actions = ['approve_comments', 'reject_comments']

    def approve_comments(self, request, queryset):
        rows_updated = queryset.update(status='approved')
        self.message_user(request, f'{rows_updated} 条评论已通过审核')
    approve_comments.short_description = '通过选中的评论'

    def reject_comments(self, request, queryset):
        rows_updated = queryset.update(status='rejected')
        self.message_user(request, f'{rows_updated} 条评论已被拒绝')
    reject_comments.short_description = '拒绝选中的评论'


@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):
    list_display = ['user', 'article', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'article__title']
