# MyBlog - 现代化博客平台

一个功能完整的博客平台，采用前后端分离架构，支持 SEO 服务端渲染。

## 技术栈

### 后端
- **框架**: Django 4.2 + Django REST Framework
- **认证**: JWT (SimpleJWT)
- **数据库**: PostgreSQL
- **功能**: 用户认证、文章 CRUD、评论、点赞、搜索、分类标签

### 前端
- **框架**: Nuxt.js 3 (Vue 3) - SSR 服务端渲染
- **样式**: Tailwind CSS
- **Markdown**: marked + highlight.js
- **XSS防护**: DOMPurify

## 功能特性

- ✅ 用户注册/登录（JWT 认证）
- ✅ Markdown 编辑器，实时预览
- ✅ 文章发布、编辑、删除
- ✅ 文章分类和标签
- ✅ 文章评论（支持回复）
- ✅ 文章点赞
- ✅ 搜索功能（标题 + 内容）
- ✅ 首页按时间倒序展示
- ✅ 热门文章、文章归档
- ✅ 个人资料设置、修改密码
- ✅ 管理员后台：文章审核、评论管理
- ✅ SEO 优化（服务端渲染 SSR）
- ✅ 响应式设计

## 项目结构

```
.
├── backend/                # Django 后端
│   ├── blog/               # blog 应用
│   │   ├── models.py       # 数据模型
│   │   ├── views.py        # API 视图
│   │   ├── serializers.py  # 序列化器
│   │   ├── urls.py         # 路由
│   │   └── admin.py        # 管理后台
│   ├── blog_project/       # Django 项目配置
│   ├── requirements.txt    # Python 依赖
│   └── manage.py           # Django 入口
└── frontend/               # Nuxt.js 前端
    ├── pages/              # 页面 (自动路由 + SSR)
    ├── components/         # 组件
    ├── composables/        # 组合式函数
    ├── layouts/            # 布局
    └── assets/             # 静态资源
```

## 快速开始

### 环境要求

- Python 3.10+
- Node.js 18+
- PostgreSQL 12+

### 1. 数据库准备

创建 PostgreSQL 数据库：

```sql
CREATE DATABASE blog_db;
CREATE USER postgres WITH PASSWORD 'postgres';
GRANT ALL PRIVILEGES ON DATABASE blog_db TO postgres;
```

### 2. 后端启动

```bash
cd backend

# 创建虚拟环境
python -m venv venv
# Windows: venv\Scripts\activate
# Linux/Mac: source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入数据库信息

# 执行数据库迁移
python manage.py migrate

# 创建超级用户
python manage.py createsuperuser

# 启动开发服务器
python manage.py runserver
```

后端将运行在 `http://localhost:8000`

- 管理后台: `http://localhost:8000/admin/`
- API 根路径: `http://localhost:8000/api/`

### 3. 前端启动

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端将运行在 `http://localhost:3000`

## API 接口

### 认证
- `POST /api/auth/register/` - 用户注册
- `POST /api/auth/login/` - 登录获取 Token
- `POST /api/auth/refresh/` - 刷新 Token
- `POST /api/auth/password/change/` - 修改密码

### 用户
- `GET /api/users/me/` - 获取当前用户信息
- `PATCH /api/users/me/` - 更新用户信息
- `GET /api/users/{id}/` - 获取用户详情

### 文章
- `GET /api/articles/` - 文章列表（支持搜索、分页、排序）
- `POST /api/articles/` - 创建文章
- `GET /api/articles/{slug}/` - 文章详情
- `PUT /api/articles/{id}/` - 更新文章
- `DELETE /api/articles/{id}/` - 删除文章
- `POST /api/articles/{id}/like/` - 点赞/取消点赞
- `GET /api/articles/hot/` - 热门文章

### 分类 & 标签
- `GET /api/categories/` - 分类列表
- `GET /api/categories/{slug}/` - 分类详情
- `GET /api/tags/` - 标签列表
- `GET /api/tags/{slug}/` - 标签详情

### 评论
- `GET /api/comments/?article={id}` - 文章评论列表
- `POST /api/comments/` - 发表评论
- `DELETE /api/comments/{id}/` - 删除评论

### 归档
- `GET /api/archive/` - 文章按月归档

## 管理后台

使用超级用户账号登录 `http://localhost:8000/admin/`：

- **文章审核**: 可以将文章设为草稿/待审核/已发布/已拒绝
- **评论管理**: 审核或删除评论
- **用户管理**: 管理用户账号
- **分类/标签管理**: 管理分类和标签

## 搜索功能

文章列表支持搜索，搜索字段包括：
- 文章标题
- 文章内容
- 文章摘要

使用方式：`GET /api/articles/?search=关键词`

## 文章状态

- `draft` - 草稿
- `pending` - 待审核
- `published` - 已发布
- `rejected` - 已拒绝

普通用户发布的文章状态为 `published`（可根据需求改为 `pending` 审核制）。

## 部署

### 后端生产部署
- 使用 Gunicorn + Nginx
- 设置 DEBUG=False
- 配置静态文件和媒体文件服务

### 前端生产部署
```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm run start
```

或者使用静态生成（SSG）：
```bash
npm run generate
```

## 开发说明

### 添加新文章
1. 登录后点击右上角"写文章"
2. 输入标题、选择分类、添加标签
3. 在左侧 Markdown 编辑器中写作，右侧实时预览
4. 可以保存草稿或直接发布

### Markdown 支持
- 标准 Markdown 语法
- GFM (GitHub Flavored Markdown)
- 代码高亮（支持多种语言）
- 表格、任务列表等

## License

MIT
