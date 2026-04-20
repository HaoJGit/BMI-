<template>
	<view class="content">
		<view class="header">
			<text class="title">BMI计算器</text>
		</view>
		
		<view class="input-section">
			<view class="input-group">
				<text class="label">身高 (cm)</text>
				<input type="number" v-model="height" placeholder="请输入身高" class="input" />
			</view>
			<view class="input-group">
				<text class="label">体重 (kg)</text>
				<input type="number" v-model="weight" placeholder="请输入体重" class="input" />
			</view>
			<view class="button-group">
				<button @click="calculateBMI" class="calculate-btn">计算BMI</button>
				<button @click="resetForm" class="reset-btn">重置</button>
			</view>
		</view>
		
		<view v-if="showResult" class="result-section">
			<view class="bmi-value">
				<text class="value">{{bmi.toFixed(1)}}</text>
				<text class="label">BMI值</text>
			</view>
			
			<view class="progress-container">
				<view class="progress-bar">
					<view class="progress-fill" :style="{width: progressWidth + '%', backgroundColor: progressColor}"></view>
				</view>
				<view class="progress-labels">
					<text>偏瘦</text>
					<text>正常</text>
					<text>偏胖</text>
					<text>肥胖</text>
				</view>
			</view>
			
			<view class="suggestion">
				<text class="suggestion-title">健康建议</text>
				<text class="suggestion-content">{{suggestion}}</text>
			</view>
		</view>
		
		<view class="wechat-section">
			<text class="wechat-title">关注公众号获取更多健康资讯</text>
			<view class="wechat-qr">
				<image src="/static/wechat-qr.jpg" mode="aspectFit" class="qr-image"></image>
			</view>
			<text class="wechat-name">不碍百岁</text>
		</view>
	</view>
</template>

<script>
	const db = uniCloud.database();
	
export default {
		data() {
			return {
				height: '',
				weight: '',
				bmi: 0,
				showResult: false,
				progressWidth: 0,
				progressColor: '#4CAF50',
				suggestion: ''
			}
		},
		onLoad() {
			this.loadSavedInput();
		},
		methods: {
			loadSavedInput() {
				const savedHeight = uni.getStorageSync('savedHeight');
				const savedWeight = uni.getStorageSync('savedWeight');
				if (savedHeight) {
					this.height = savedHeight;
				}
				if (savedWeight) {
					this.weight = savedWeight;
				}
			},
			saveInput() {
				if (this.height) {
					uni.setStorageSync('savedHeight', this.height);
				}
				if (this.weight) {
					uni.setStorageSync('savedWeight', this.weight);
				}
			},
			calculateBMI() {
				if (!this.height || !this.weight) {
					uni.showToast({
						title: '请输入身高和体重',
						icon: 'none'
					});
					return;
				}
				
				// 保存输入到本地存储
				this.saveInput();
				
				const heightInMeters = this.height / 100;
				this.bmi = this.weight / (heightInMeters * heightInMeters);
				this.showResult = true;
				
				// 计算进度条宽度和颜色
				let category = '';
				if (this.bmi < 18.5) {
					this.progressWidth = 25;
					this.progressColor = '#2196F3';
					this.suggestion = '您的体重偏瘦，建议适当增加营养摄入，保持均衡饮食，适当进行力量训练。';
					category = '偏瘦';
				} else if (this.bmi < 24) {
					this.progressWidth = 50;
					this.progressColor = '#4CAF50';
					this.suggestion = '您的体重正常，继续保持健康的生活方式和均衡的饮食。';
					category = '正常';
				} else if (this.bmi < 28) {
					this.progressWidth = 75;
					this.progressColor = '#FFC107';
					this.suggestion = '您的体重偏胖，建议控制饮食，增加运动量，保持健康的生活习惯。';
					category = '偏胖';
				} else {
					this.progressWidth = 100;
					this.progressColor = '#F44336';
					this.suggestion = '您的体重肥胖，建议咨询医生或营养师，制定科学的减肥计划，增加运动量。';
					category = '肥胖';
				}
				
				// 存储记录到云端和本地
				this.saveRecord(category);
			},
			saveRecord(category) {
				// 获取当前日期（格式：YYYY-MM-DD）
				const today = new Date();
				const dateStr = today.toISOString().split('T')[0];
				
				// 准备新记录
				const newRecord = {
					date: dateStr,
					bmi: this.bmi,
					height: this.height,
					weight: this.weight,
					category: category
				};
				
				// 保存到本地存储（确保数据安全）
				this.saveToLocal(dateStr, newRecord);
				
				// 尝试保存到云端数据库
				this.saveToCloud(dateStr, newRecord);
			},
			saveToCloud(dateStr, record) {
				// 先查询今天是否已有记录
				db.collection('BMI记录').where({
					date: dateStr
				}).get().then((res) => {
					if (res.result.data && res.result.data.length > 0) {
						// 更新今天的记录
						const recordId = res.result.data[0]._id;
						db.collection('BMI记录').doc(recordId).update(record).then((updateRes) => {
							console.log('云端记录更新成功');
							uni.showToast({
								title: '记录已保存',
								icon: 'success'
							});
						}).catch((err) => {
							console.error('云端记录更新失败', err);
							uni.showToast({
								title: '云端保存失败',
								icon: 'none'
							});
						});
					} else {
						// 添加新记录
						db.collection('BMI记录').add(record).then((addRes) => {
							console.log('云端记录添加成功');
							uni.showToast({
								title: '记录已保存',
								icon: 'success'
							});
						}).catch((err) => {
							console.error('云端记录添加失败', err);
							uni.showToast({
								title: '云端保存失败',
								icon: 'none'
							});
						});
					}
				}).catch((err) => {
					console.error('查询云端记录失败', err);
					// 查询失败，尝试直接添加
					db.collection('BMI记录').add(record).then((addRes) => {
						console.log('云端记录添加成功');
						uni.showToast({
							title: '记录已保存',
							icon: 'success'
						});
					}).catch((addErr) => {
						console.error('云端记录添加失败', addErr);
						uni.showToast({
							title: '云端保存失败',
							icon: 'none'
						});
					});
				});
			},
			saveToLocal(dateStr, record) {
				// 获取现有记录
				let records = uni.getStorageSync('bmiRecords') || [];
				
				// 检查今天是否已有记录
				const todayIndex = records.findIndex(r => r.date === dateStr);
				
				if (todayIndex !== -1) {
					// 更新今天的记录（覆盖）
					records[todayIndex] = record;
					console.log('更新当天记录:', record);
				} else {
					// 添加新记录
					records.push(record);
					console.log('添加新记录:', record);
				}
				
				// 保存到本地存储
				uni.setStorageSync('bmiRecords', records);
				console.log('本地存储已更新，当前记录数:', records.length);
			},
			resetForm() {
				this.height = '';
				this.weight = '';
				this.bmi = 0;
				this.showResult = false;
				this.progressWidth = 0;
				this.progressColor = '#4CAF50';
				this.suggestion = '';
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

	.input-section {
		width: 100%;
		max-width: 600rpx;
		margin-bottom: 60rpx;
	}

	.input-group {
		margin-bottom: 30rpx;
	}

	.label {
		display: block;
		font-size: 28rpx;
		color: #666;
		margin-bottom: 10rpx;
	}

	.input {
		width: 100%;
		height: 80rpx;
		border: 2rpx solid #ddd;
		border-radius: 10rpx;
		padding: 0 20rpx;
		font-size: 32rpx;
		background-color: #f9f9f9;
	}

	.button-group {
		display: flex;
		gap: 20rpx;
		margin-top: 20rpx;
	}

	.calculate-btn {
		flex: 1;
		height: 80rpx;
		background-color: #4CAF50;
		color: white;
		font-size: 32rpx;
		font-weight: bold;
		border-radius: 10rpx;
	}

	.reset-btn {
		flex: 1;
		height: 80rpx;
		background-color: #f9f9f9;
		color: #666;
		font-size: 32rpx;
		font-weight: bold;
		border-radius: 10rpx;
		border: 2rpx solid #ddd;
	}

	.result-section {
		width: 100%;
		max-width: 600rpx;
		background-color: #f9f9f9;
		border-radius: 20rpx;
		padding: 40rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
		animation: fadeIn 0.5s ease-in-out;
	}

	.bmi-value {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 40rpx;
	}

	.value {
		font-size: 80rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
	}

	.progress-container {
		margin-bottom: 40rpx;
	}

	.progress-bar {
		height: 20rpx;
		background-color: #e0e0e0;
		border-radius: 10rpx;
		overflow: hidden;
		margin-bottom: 10rpx;
	}

	.progress-fill {
		height: 100%;
		transition: width 1s ease-in-out, background-color 1s ease-in-out;
	}

	.progress-labels {
		display: flex;
		justify-content: space-between;
		font-size: 20rpx;
		color: #666;
	}

	.suggestion {
		background-color: white;
		border-radius: 10rpx;
		padding: 20rpx;
	}

	.suggestion-title {
		display: block;
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 15rpx;
	}

	.suggestion-content {
		font-size: 24rpx;
		color: #666;
		line-height: 1.5;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(20rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.wechat-section {
		width: 100%;
		max-width: 600rpx;
		margin-top: 60rpx;
		margin-bottom: 40rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 30rpx;
		background-color: #f9f9f9;
		border-radius: 20rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
		animation: fadeIn 0.5s ease-in-out;
	}

	.wechat-title {
		font-size: 24rpx;
		color: #666;
		margin-bottom: 20rpx;
		text-align: center;
	}

	.wechat-qr {
		margin-bottom: 20rpx;
	}

	.qr-image {
		width: 200rpx;
		height: 200rpx;
	}

	.wechat-name {
		font-size: 24rpx;
		color: #333;
		font-weight: bold;
	}
</style>