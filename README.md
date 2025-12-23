## 配置MongoDB

```
https://www.mongodb.com/try/download/enterprise

手动将内容 copy /usr/local/mongdb
配置变量： export PATH=$PATH:/usr/local/mongodb-6.0.26/bin
验证： mongod -version

启动: mongod --dbpath <path>
比如：mongod --dbpath /Users/chen/working/chen/react-next-app/koa-server/src/config
浏览器访问：http://localhost:27017/
看到：It looks like you are trying to access MongoDB over HTTP on the native driver port. 
即表示成功
```

## Koa 电商后端 (新)
位于 `koa-server/`。提供基础接口：`/api/auth`、`/api/products`、`/api/orders`、`/api/users`。

运行步骤：

```bash
cd koa-server
# 安装依赖（推荐 pnpm）
pnpm install

# 设置环境变量（创建 .env 文件）
# MONGODB_URI=mongodb://localhost:27017/koa_ecommerce
# JWT_SECRET=your_secure_secret
# PORT=5050

# 启动开发服务
pnpm dev
# 或生产模式
pnpm start
```

基础接口：
- POST `/api/auth/register` 注册
- POST `/api/auth/login` 登录
- GET `/api/products` 列表；GET `/api/products/:id` 详情
- 需要登录：
  - POST `/api/products` 新建商品；PUT/DELETE `/api/products/:id`
  - POST `/api/orders` 下单；GET `/api/orders/mine` 我的订单；GET `/api/orders/:id` 订单详情
  - GET `/api/users/me` 个人信息

## 部署到 Vercel

项目已配置为支持 Vercel serverless 部署。

### 部署步骤：

1. **安装 Vercel CLI**（如果还没有）：
```bash
npm i -g vercel
```

2. **登录 Vercel**：
```bash
vercel login
```

3. **在项目根目录部署**：
```bash
vercel
```

4. **设置环境变量**：
在 Vercel 项目设置中添加以下环境变量：
- `MONGODB_URI` - MongoDB 连接字符串（例如：`mongodb+srv://user:password@cluster.mongodb.net/dbname`）
- `JWT_SECRET` - JWT 密钥（用于 token 签名）

5. **生产环境部署**：
```bash
vercel --prod
```

### 注意事项：

- 确保使用云 MongoDB（如 MongoDB Atlas），而不是本地 MongoDB
- 数据库连接已优化为 serverless 环境，会自动重用连接
- 所有路由都会通过 `/api/*` 路径访问


# Mcp

** 添加 Mcp Server 到 vscode **

```bash
code --add-mcp "{\"name\":\"my-server\",\"type\":\"http\",\"url\":\"http://localhost:3000/mcp\"}"
```

** MCP Inspector **

```bash
npx @modelcontextprotocol/inspector and connect to the streamable HTTP URL http://localhost:3000/mcp
```

## 后端部署

```bash
sudo mkdir -p /var/www    #新建目录
git clone https://github.com/chenwei0922/koa-server.git  #下载项目

# 配置nodejs
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -   #下载并设置安装源
apt-get install -y nodejs 
npm install -g pnpm


# 配置pm2
npm install -g pm2                            #安装pm2
pm2 start src/server.js --name "koa-server"   #启动服务
pm2 logs koa-server   #日志查看启动是否成功
pm2 startup           #生成开机自启动命令，终端会吐出一行以 sudo env PATH... 开头的命令，复制这行命令并在终端里运行它。
pm2 save                 #保存当前应用列表，会“冻结”当前的进程列表，确保下次开机时自动恢复 koa-server
pm2 list                 #查看当前运行状态
pm2 restart koa-server   #重启服务，当更新了代码后，需要重启服务
pm2 stop koa-server      #停止服务

# 配置环境变量
nano .env # 添加环境变量，粘贴你的配置，然后按 Ctrl+O 保存，Ctrl+X 退出

# 配置nginx，打通外部访问
apt install nginx -y                             #安装nginx
sudo nano /etc/nginx/sites-available/koa-server  #创建配置文件
sudo ln -s /etc/nginx/sites-available/koa-server /etc/nginx/sites-enabled/  #建立软链接
sudo rm /etc/nginx/sites-enabled/default         # 删除默认的欢迎页面配置 (防止冲突)
sudo nginx -t                                    # 检查配置文件是否正确
sudo systemctl restart nginx                     # 重启 Nginx

```

```
server {
  listen 80;
  server_name _;  # 因为你可能还没域名，这里代表“接受所有IP访问”

  location / {
      proxy_pass http://127.0.0.1:3000; # <--- ⚠️ 确认这里是你 Koa 的端口
      proxy_http_version 1.1;
      proxy_set_header Upgrade $http_upgrade;
      proxy_set_header Connection 'upgrade';
      proxy_set_header Host $host;
      proxy_cache_bypass $http_upgrade;
  }
}
```

## 更新流程
```bash
cd /var/www/koa-server 
git pull
pnpm install
pm2 restart koa-server

pm2 logs --lines 100 #debug，查看日志
pm2 monit            #debug,监控，看仪表盘
```


## 域名托管cloudflare，绑定域名，配置域名
账户主页 -> 添加域 -> 将digital上的名称服务器修改为cloudflare的，cloudflare点立即检查
dns记录，绑定ip跟域名，之后重启nginx

```bash
#https配置
sudo apt install -y certbot python3-certbot-nginx  #安装插件Certbot，用 Certbot 来自动申请 Let's Encrypt 的免费证书
sudo certbot --nginx                               #运行自动配置脚本

```

