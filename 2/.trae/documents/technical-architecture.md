# 内部员工请假系统 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    A["React 前端"] --> B["Express API 服务"]
    B --> C["MySQL 数据库"]
    B --> D["邮件服务 (Nodemailer)"]
    B --> E["JWT 认证"]
```

## 2. 技术描述

### 2.1 前端技术栈
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS 3
- **状态管理**: Zustand
- **路由**: React Router DOM v6
- **UI 图标**: Lucide React
- **HTTP 客户端**: Axios

### 2.2 后端技术栈
- **运行时**: Node.js
- **框架**: Express 4
- **语言**: TypeScript
- **数据库**: MySQL
- **ORM**: mysql2 + 原生 SQL
- **认证**: JWT (jsonwebtoken)
- **密码加密**: bcryptjs
- **邮件发送**: Nodemailer
- **日期处理**: date-fns

### 2.3 项目结构
```
.
├── src/                    # 前端源码
│   ├── components/         # 通用组件
│   ├── pages/              # 页面组件
│   ├── hooks/              # 自定义 Hooks
│   ├── store/              # Zustand 状态管理
│   ├── utils/              # 工具函数
│   ├── types/              # TypeScript 类型定义
│   ├── api/                # API 请求封装
│   └── App.tsx             # 应用入口
├── api/                    # 后端源码
│   ├── src/
│   │   ├── controllers/    # 控制器
│   │   ├── services/       # 业务逻辑
│   │   ├── routes/         # 路由定义
│   │   ├── middleware/     # 中间件
│   │   ├── config/         # 配置
│   │   ├── utils/          # 工具函数
│   │   └── index.ts        # 服务入口
│   └── migrations/         # 数据库迁移
├── shared/                 # 前后端共享类型
└── package.json
```

## 3. 前端路由定义

| 路由 | 页面 | 权限 |
|------|------|------|
| /login | 登录页 | 公开 |
| /dashboard | 仪表盘 | 登录用户 |
| /leave/apply | 请假申请 | 普通员工/经理 |
| /leave/records | 请假记录 | 登录用户 |
| /approval | 审批管理 | 经理/HR |
| /calendar | 日历视图 | 登录用户 |
| /users | 用户管理 | HR |

## 4. API 定义

### 4.1 认证接口

#### 登录
```typescript
// POST /api/auth/login
interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    name: string;
    email: string;
    role: 'employee' | 'manager' | 'hr';
    departmentId: number;
  };
}
```

### 4.2 请假接口

#### 获取假期余额
```typescript
// GET /api/leave/balance
interface LeaveBalance {
  annual: number;      // 年假
  personal: number;    // 事假
  sick: number;        // 病假
  usedAnnual: number;
  usedPersonal: number;
  usedSick: number;
}
```

#### 发起请假申请
```typescript
// POST /api/leave/apply
interface ApplyLeaveRequest {
  type: 'annual' | 'personal' | 'sick';
  startDate: string;    // YYYY-MM-DD
  endDate: string;      // YYYY-MM-DD
  reason: string;
}

interface ApplyLeaveResponse {
  id: number;
  days: number;
  status: 'pending';
}
```

#### 获取请假记录
```typescript
// GET /api/leave/records?status=&type=&page=&pageSize=
interface LeaveRecord {
  id: number;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approverName?: string;
  approvalComment?: string;
  approvedAt?: string;
  applicant: {
    id: number;
    name: string;
    department: string;
  };
}
```

### 4.3 审批接口

#### 获取待审批列表
```typescript
// GET /api/approval/pending
interface PendingApproval extends LeaveRecord {}
```

#### 审批操作
```typescript
// POST /api/approval/:id/action
interface ApprovalActionRequest {
  action: 'approve' | 'reject';
  comment?: string;
}
```

### 4.4 日历接口

#### 获取指定范围内请假数据
```typescript
// GET /api/calendar?start=&end=&scope=
interface CalendarLeave {
  id: number;
  userId: number;
  userName: string;
  department: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  status: string;
}
```

### 4.5 用户管理接口（HR）

#### 获取用户列表
```typescript
// GET /api/users?departmentId=
interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  role: string;
  departmentId: number;
  departmentName: string;
  leaveBalance: LeaveBalance;
}
```

#### 调整假期余额
```typescript
// PUT /api/users/:id/balance
interface UpdateBalanceRequest {
  annual?: number;
  personal?: number;
  sick?: number;
}
```

## 5. 服务端架构图

```mermaid
graph TD
    A["客户端请求"] --> B["路由层 (Routes)"]
    B --> C["中间件 (Middleware)"]
    C --> D["控制器 (Controllers)"]
    D --> E["服务层 (Services)"]
    E --> F["数据访问 (Database)"]
    F --> G["MySQL"]
    E --> H["邮件服务 (Nodemailer)"]
    E --> I["JWT 认证"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USERS ||--o{ LEAVE_RECORDS : "发起"
    USERS ||--o{ LEAVE_RECORDS : "审批"
    DEPARTMENTS ||--o{ USERS : "包含"
    LEAVE_RECORDS ||--o{ APPROVAL_FLOWS : "有"
    
    USERS {
        int id PK
        string username
        string password_hash
        string name
        string email
        string role
        int department_id FK
        datetime created_at
    }
    
    DEPARTMENTS {
        int id PK
        string name
        int manager_id FK
    }
    
    LEAVE_RECORDS {
        int id PK
        int user_id FK
        string type
        date start_date
        date end_date
        decimal days
        string reason
        string status
        int approver_id FK
        text approval_comment
        datetime approved_at
        datetime created_at
        datetime updated_at
    }
    
    LEAVE_BALANCES {
        int id PK
        int user_id FK
        int year
        decimal annual
        decimal personal
        decimal sick
        decimal used_annual
        decimal used_personal
        decimal used_sick
    }
    
    APPROVAL_FLOWS {
        int id PK
        int leave_id FK
        int approver_id FK
        string action
        text comment
        datetime created_at
    }
```

### 6.2 DDL 语句

```sql
-- 部门表
CREATE TABLE departments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  manager_id INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 用户表
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  role ENUM('employee', 'manager', 'hr') NOT NULL DEFAULT 'employee',
  department_id INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- 假期余额表
CREATE TABLE leave_balances (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  year INT NOT NULL,
  annual DECIMAL(5,1) DEFAULT 10,
  personal DECIMAL(5,1) DEFAULT 5,
  sick DECIMAL(5,1) DEFAULT 5,
  used_annual DECIMAL(5,1) DEFAULT 0,
  used_personal DECIMAL(5,1) DEFAULT 0,
  used_sick DECIMAL(5,1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE KEY unique_user_year (user_id, year)
);

-- 请假记录表
CREATE TABLE leave_records (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('annual', 'personal', 'sick') NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  days DECIMAL(5,1) NOT NULL,
  reason TEXT,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  approver_id INT,
  approval_comment TEXT,
  approved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (approver_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_date_range (start_date, end_date)
);

-- 审批流程表
CREATE TABLE approval_flows (
  id INT PRIMARY KEY AUTO_INCREMENT,
  leave_id INT NOT NULL,
  approver_id INT NOT NULL,
  action ENUM('approve', 'reject') NOT NULL,
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (leave_id) REFERENCES leave_records(id),
  FOREIGN KEY (approver_id) REFERENCES users(id),
  INDEX idx_leave_id (leave_id)
);
```

### 6.3 初始数据

```sql
-- 插入部门
INSERT INTO departments (name, manager_id) VALUES
('技术部', NULL),
('产品部', NULL),
('人力资源部', NULL);

-- 插入示例用户 (密码均为 123456)
INSERT INTO users (username, password_hash, name, email, role, department_id) VALUES
('admin', '$2a$10$...', '系统管理员', 'admin@company.com', 'hr', 3),
('zhangsan', '$2a$10$...', '张三', 'zhangsan@company.com', 'employee', 1),
('lisi', '$2a$10$...', '李四', 'lisi@company.com', 'manager', 1),
('wangwu', '$2a$10$...', '王五', 'wangwu@company.com', 'employee', 2);

-- 插入假期余额
INSERT INTO leave_balances (user_id, year, annual, personal, sick) VALUES
(2, 2024, 10, 5, 5),
(3, 2024, 10, 5, 5),
(4, 2024, 10, 5, 5);

-- 更新部门经理
UPDATE departments SET manager_id = 3 WHERE id = 1;
```
