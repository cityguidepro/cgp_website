const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'public', 'locales');
const cnPath = path.join(root, 'cn', 'common.json');
const enPath = path.join(root, 'en', 'common.json');
const tcPath = path.join(root, 'tc', 'common.json');
const cn = JSON.parse(fs.readFileSync(cnPath, 'utf8'));
const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const tc = JSON.parse(fs.readFileSync(tcPath, 'utf8'));

const additions = {
  'CityGuidePro 社区平台': 'CityGuidePro Community Platform',
  'Cookie/追踪说明': 'Cookie & Tracking Notice',
  Facebook: 'Facebook',
  Houzz: 'Houzz',
  "Licensee's Legal Name": "Licensee's Legal Name",
  "Licensee's Name": "Licensee's Name",
  "Licensee's Number": "Licensee's Number",
  Yelp: 'Yelp',
  一级分类: 'Primary category',
  两次输入的密码不一致: 'The passwords do not match',
  个人主页内容: 'Profile content',
  个人网站: 'Personal website',
  '了解个人资料的收集、使用和管理方式':
    'Learn how personal data is collected, used, and managed',
  了解使用网站和账号时的基本条款:
    'Learn the basic terms for using the website and your account',
  了解房源数据范围和独立核验要求:
    'Learn about listing data coverage and independent verification',
  二级分类: 'Secondary category',
  位置与价格: 'Location and price',
  '保存中…': 'Saving…',
  停车位: 'Parking spaces',
  关闭菜单: 'Close menu',
  '内容会保存到 CityGuidePro 后端，并显示在 Explore 信息流中。':
    'Content is saved to CityGuidePro and displayed in the Explore feed.',
  内容发布规范: 'Content Guidelines',
  刚刚发布: 'Just published',
  卫生间: 'Bathrooms',
  发布类型: 'Publication type',
  只看有图: 'Photos only',
  可以切换到其他分类继续浏览: 'Switch to another category to continue browsing',
  可入住日期: 'Available date',
  售价: 'Sale price',
  地址: 'Address',
  城市: 'City',
  基本信息: 'Basic information',
  头像更新成功: 'Avatar updated',
  宠物: 'Pets',
  '密码至少需要 8 个字符': 'Password must be at least 8 characters',
  小红书: 'RED',
  已有账号: 'Already have an account',
  广东话: 'Cantonese',
  微信账号: 'WeChat ID',
  房源信息免责声明: 'Listing Disclaimer',
  房源信息和演示数据免责声明: 'Listing and Demo Data Disclaimer',
  房源类型: 'Listing type',
  手机号码更新成功: 'Phone number updated',
  打开菜单: 'Open menu',
  找搭子主题: 'Activity topic',
  '描述内容、时间、地点或物品详情':
    'Describe the content, time, location, or item details',
  描述文案: 'Description',
  搜索房源: 'Search listings',
  搜索标题或描述: 'Search title or description',
  政策与规则: 'Policies and rules',
  新建文章: 'New article',
  新旧程度: 'Condition',
  普通话: 'Mandarin',
  暂无该分类商品: 'No items in this category',
  最短租期: 'Minimum lease',
  月租: 'Monthly rent',
  服务语言: 'Service languages',
  查看社区内容和交易信息发布规则:
    'Read the rules for community and marketplace content',
  沟通语言: 'Communication languages',
  物业类型: 'Property type',
  '特别域名只能包含字母、数字、连字符和下划线':
    'Custom URL may only contain letters, numbers, hyphens, and underscores',
  用户协议: 'Terms of Service',
  '用户名 / 手机号 / 邮箱': 'Username / phone / email',
  用户名不能为空: 'Username is required',
  电子邮箱更新成功: 'Email updated',
  确定: 'Confirm',
  社交账号: 'Social accounts',
  移动端导航: 'Mobile navigation',
  管理员入口: 'Admin portal',
  '管理登录、偏好和分析技术':
    'Manage login, preferences, and analytics technologies',
  绑定或更改手机: 'Add or change phone',
  绑定或更改邮箱: 'Add or change email',
  联系人姓名: 'Contact name',
  联系地址: 'Contact address',
  联系方式: 'Contact details',
  联系电话: 'Phone number',
  英文: 'English',
  草稿箱: 'Drafts',
  详细地址: 'Full address',
  请再次输入新密码: 'Enter the new password again',
  请输入有效手机号: 'Enter a valid phone number',
  请输入有效邮箱: 'Enter a valid email address',
  '请选择小于 5MB 的图片': 'Choose an image under 5 MB',
  费用包含: 'Utilities included',
  资料更新成功: 'Profile updated',
  输入手机号码: 'Enter phone number',
  输入新密码: 'Enter new password',
  返回: 'Back',
  '选择多张图片或视频，最多 12 个':
    'Select multiple images or videos, up to 12',
  邮箱地址: 'Email address',
  面积: 'Floor area',
  '正在加载用户资料…': 'Loading your profile…',
  无法加载设置: 'Unable to load settings',
  用户资料加载失败: 'Unable to load profile',
  '网络连接失败，请稍后重试':
    'Network connection failed. Please try again later.',
  重新加载: 'Reload',
  '1小时前': '1 hour ago',
  主要导航: 'Primary navigation',
  账户导航: 'Account navigation',
  折叠侧边栏: 'Collapse sidebar',
  展开侧边栏: 'Expand sidebar',
  信息流切换: 'Feed switcher',
  暂时没有帖子: 'No posts yet',
  '成为第一个分享本地生活的人。':
    'Be the first to share something about local life.',
  关注列表还是空的: 'Your following feed is empty',
  '关注感兴趣的用户后，他们的新内容会出现在这里。':
    'Follow people you like and their new posts will appear here.',
  去发现: 'Explore posts',
  '每篇帖子最多上传 12 个图片或视频':
    'You can upload up to 12 images or videos per post',
  '单个图片或视频请控制在 20MB 以内':
    'Each image or video must be under 20 MB',
  '请填写标题、描述文案和标签':
    'Enter a title, description, and tag',
  移除媒体: 'Remove media',
};

const traditional = (value) =>
  value
    .replaceAll('社区', '社區')
    .replaceAll('追踪', '追蹤')
    .replaceAll('说明', '說明')
    .replaceAll('一级', '一級')
    .replaceAll('二级', '二級')
    .replaceAll('密码', '密碼')
    .replaceAll('个人', '個人')
    .replaceAll('网站', '網站')
    .replaceAll('资料', '資料')
    .replaceAll('收集', '收集')
    .replaceAll('使用', '使用')
    .replaceAll('管理', '管理')
    .replaceAll('房源', '房源')
    .replaceAll('数据', '數據')
    .replaceAll('验证', '驗證')
    .replaceAll('价格', '價格')
    .replaceAll('停车', '停車')
    .replaceAll('关闭', '關閉')
    .replaceAll('发布', '發佈')
    .replaceAll('内容', '內容')
    .replaceAll('显示', '顯示')
    .replaceAll('刚刚', '剛剛')
    .replaceAll('卫生间', '衛生間')
    .replaceAll('图片', '圖片')
    .replaceAll('继续', '繼續')
    .replaceAll('浏览', '瀏覽')
    .replaceAll('入住', '入住')
    .replaceAll('地址', '地址')
    .replaceAll('城市', '城市')
    .replaceAll('基本信息', '基本信息')
    .replaceAll('头像', '頭像')
    .replaceAll('更新', '更新')
    .replaceAll('宠物', '寵物')
    .replaceAll('字符', '字符')
    .replaceAll('账号', '賬號')
    .replaceAll('手机号码', '手機號碼')
    .replaceAll('打开', '打開')
    .replaceAll('主题', '主題')
    .replaceAll('时间', '時間')
    .replaceAll('地点', '地點')
    .replaceAll('物品', '物品')
    .replaceAll('详情', '詳情')
    .replaceAll('描述', '描述')
    .replaceAll('搜索', '搜尋')
    .replaceAll('标题', '標題')
    .replaceAll('政策', '政策')
    .replaceAll('规则', '規則')
    .replaceAll('新建', '新建')
    .replaceAll('文章', '文章')
    .replaceAll('新旧', '新舊')
    .replaceAll('暂无', '暫無')
    .replaceAll('分类', '分類')
    .replaceAll('商品', '商品')
    .replaceAll('最短', '最短')
    .replaceAll('服务', '服務')
    .replaceAll('语言', '語言')
    .replaceAll('查看', '查看')
    .replaceAll('交易', '交易')
    .replaceAll('物业', '物業')
    .replaceAll('特别域名', '特別域名')
    .replaceAll('字母', '字母')
    .replaceAll('数字', '數字')
    .replaceAll('用户', '用戶')
    .replaceAll('不能为空', '不能為空')
    .replaceAll('电子邮箱', '電子郵箱')
    .replaceAll('确定', '確定')
    .replaceAll('社交', '社交')
    .replaceAll('移动端', '移動端')
    .replaceAll('管理员', '管理員')
    .replaceAll('偏好', '偏好')
    .replaceAll('联系', '聯繫')
    .replaceAll('草稿箱', '草稿箱')
    .replaceAll('详细', '詳細')
    .replaceAll('请输入', '請輸入')
    .replaceAll('有效', '有效')
    .replaceAll('请选择', '請選擇')
    .replaceAll('费用', '費用')
    .replaceAll('输入', '輸入')
    .replaceAll('返回', '返回')
    .replaceAll('多个', '多個')
    .replaceAll('邮箱', '郵箱')
    .replaceAll('面积', '面積')
    .replaceAll('加载', '載入')
    .replaceAll('失败', '失敗')
    .replaceAll('网络连接', '網絡連接')
    .replaceAll('重试', '重試');

for (const [key, english] of Object.entries(additions)) {
  cn[key] = key;
  en[key] = english;
  tc[key] = traditional(key);
}

for (const [localePath, data] of [
  [cnPath, cn],
  [enPath, en],
  [tcPath, tc],
]) {
  fs.writeFileSync(localePath, `${JSON.stringify(data, null, 2)}\n`);
}
