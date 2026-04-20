<template>
	<view class="content">
		<view class="header">
			<text class="title">健康工具</text>
		</view>
		<view class="tools-list">
			<view class="tool-item" @click="wechatLogin">
				<view class="tool-icon">📱</view>
				<view class="tool-info">
					<text class="tool-title">微信登录</text>
					<text class="tool-desc">登录后可进行每日记录</text>
				</view>
				<text class="tool-arrow">→</text>
			</view>
			<view class="tool-item" @click="navigateToBmi">
				<view class="tool-icon">📊</view>
				<view class="tool-info">
					<text class="tool-title">BMI计算器</text>
					<text class="tool-desc">计算身体质量指数</text>
				</view>
				<text class="tool-arrow">→</text>
			</view>
			

			
			<view class="tool-item" @click="navigateToTreehole">
				<view class="tool-icon">🌳</view>
				<view class="tool-info">
					<text class="tool-title">树洞倾诉</text>
					<text class="tool-desc">说出你的心事</text>
				</view>
				<text class="tool-arrow">→</text>
			</view>
			
			<view class="tool-item" @click="navigateToIdealWeight">
				<view class="tool-icon">⚖️</view>
				<view class="tool-info">
					<text class="tool-title">理想体重计算器</text>
					<text class="tool-desc">计算理想体重范围</text>
				</view>
				<text class="tool-arrow">→</text>
			</view>
			
			<!-- <view class="tool-item" @click="clearLocalData">
				<view class="tool-icon">🗑️</view>
				<view class="tool-info">
					<text class="tool-title">清空本地数据</text>
					<text class="tool-desc">清空所有BMI记录和打卡数据</text>
				</view>
				<text class="tool-arrow">→</text>
			</view> -->
			
			<!-- <view class="tool-item" @click="generateTestData">
				<view class="tool-icon">📈</view>
				<view class="tool-info">
					<text class="tool-title">生成测试数据</text>
					<text class="tool-desc">生成1年的BMI测试数据</text>
				</view>
				<text class="tool-arrow">→</text>
			</view> -->
			
			<view class="tool-item" @click="logout" v-if="userInfo">
				<view class="tool-icon">🚪</view>
				<view class="tool-info">
					<text class="tool-title">退出登录</text>
					<text class="tool-desc">退出当前微信账号登录</text>
				</view>
				<text class="tool-arrow">→</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				userInfo: null
			}
		},
		onLoad() {
			// 检查登录状态
			this.checkLoginStatus();
		},
		methods: {
			navigateToBmi() {
				uni.switchTab({
					url: '/pages/index/index'
				});
			},
			navigateToIdealWeight() {
				uni.navigateTo({
					url: '/pages/tools/ideal-weight'
				});
			},
			wechatLogin() {
				// 调用微信登录
				uni.showLoading({
					title: '登录中...'
				});
				
				uni.login({
					provider: 'weixin',
					success: (loginRes) => {
						console.log('微信登录成功', loginRes);
						
						// 检查是否有code
						if (!loginRes.code) {
							uni.hideLoading();
							uni.showToast({
								title: '登录失败：未获取到code',
								icon: 'none'
							});
							return;
						}
						
						// 获取用户信息
						uni.getUserInfo({
							provider: 'weixin',
							success: (infoRes) => {
								console.log('获取用户信息成功', infoRes);
								this.userInfo = infoRes.userInfo;
								// 保存用户信息到本地存储
								uni.setStorageSync('userInfo', infoRes.userInfo);
								uni.hideLoading();
								uni.showToast({
									title: '登录成功',
									icon: 'success'
								});
							},
							fail: (err) => {
								console.error('获取用户信息失败', err);
								uni.hideLoading();
								uni.showToast({
									title: '获取用户信息失败',
									icon: 'none'
								});
							}
						});
					},
					fail: (err) => {
						console.error('微信登录失败', err);
						uni.hideLoading();
						uni.showToast({
							title: '登录失败',
							icon: 'none'
						});
					}
				});
			},
			checkLoginStatus() {
				// 检查本地存储中是否有用户信息
				const userInfo = uni.getStorageSync('userInfo');
				if (userInfo) {
					this.userInfo = userInfo;
				}
			},
			clearLocalData() {
				// 弹出确认对话框
				uni.showModal({
					title: '确认清空',
					content: '确定要清空所有本地数据吗？此操作不可恢复。',
					confirmText: '确定',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							// 清空本地存储
							uni.removeStorageSync('bmiRecords');
							uni.removeStorageSync('checkins');
							uni.removeStorageSync('savedHeight');
							uni.removeStorageSync('savedWeight');
							// 显示成功提示
							uni.showToast({
								title: '本地数据已清空',
								icon: 'success'
							});
						}
					}
				});
			},
			generateTestData() {
				// 弹出确认对话框
				uni.showModal({
					title: '确认生成',
					content: '确定要生成1年的测试数据吗？这将覆盖现有的BMI记录。',
					confirmText: '确定',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							// 生成1年的测试数据
							const records = [];
							const today = new Date();
							
							// 基础数据
							let baseHeight = 175;
							let baseWeight = 70;
							
							for (let i = 364; i >= 0; i--) {
								const date = new Date(today);
								date.setDate(today.getDate() - i);
								const dateStr = date.toISOString().split('T')[0];
								
								// 模拟体重变化（随机波动）
								const weightChange = (Math.random() - 0.5) * 2;
								const weight = parseFloat((baseWeight + weightChange).toFixed(1));
								
								// 计算BMI
								const heightInMeters = baseHeight / 100;
								const bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
								
								// 确定BMI分类
								let category = '';
								if (bmi < 18.5) {
									category = '偏瘦';
								} else if (bmi < 24) {
									category = '正常';
								} else if (bmi < 28) {
									category = '偏胖';
								} else {
									category = '肥胖';
								}
								
								records.push({
									date: dateStr,
									height: baseHeight,
									weight: weight,
									bmi: bmi,
									category: category
								});
								
								// 更新基础体重，模拟长期趋势
								baseWeight = weight;
							}
							
							// 保存到本地存储
							uni.setStorageSync('bmiRecords', records);
							
							// 显示成功提示
							uni.showToast({
								title: '已生成1年测试数据',
								icon: 'success'
							});
						}
					}
				});
			},
			logout() {
				// 弹出确认对话框
				uni.showModal({
					title: '确认退出',
					content: '确定要退出登录吗？',
					confirmText: '确定',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							// 清除本地存储中的用户信息
							uni.removeStorageSync('userInfo');
							// 显示退出成功提示
							uni.showToast({
								title: '已退出登录',
								icon: 'success'
							});
							// 刷新页面，更新用户状态
							this.userInfo = null;
							// 跳转到BMI记录页面，触发页面刷新
							uni.switchTab({
								url: '/pages/records/records'
							});
						}
					}
				});
			},
			navigateToTreehole() {
				uni.navigateTo({
					url: '/pages/tools/treehole'
				});
			}
		}
	}
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 40rpx;
		min-height: 100vh;
	}

	.header {
		margin-top: 60rpx;
		margin-bottom: 60rpx;
	}

	.title {
		font-size: 48rpx;
		font-weight: bold;
		color: #333;
	}

	.tools-list {
		width: 100%;
		max-width: 600rpx;
	}

	.tool-item {
		display: flex;
		align-items: center;
		background-color: #f9f9f9;
		border-radius: 20rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.tool-item:hover {
		transform: translateY(-5rpx);
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.15);
	}

	.tool-icon {
		font-size: 48rpx;
		margin-right: 30rpx;
	}

	.tool-info {
		flex: 1;
	}

	.tool-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 5rpx;
	}

	.tool-desc {
		font-size: 24rpx;
		color: #666;
	}

	.tool-arrow {
		font-size: 32rpx;
		color: #999;
	}
</style>