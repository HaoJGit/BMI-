<template>
	<view class="content">
		<view class="header">
			<text class="title">BMI记录</text>
			<view class="header-right">
				<view v-if="userInfo" class="user-info">
					<image :src="userInfo.avatarUrl" class="avatar"></image>
					<text class="user-name">{{userInfo.nickName}}</text>
				</view>
				<view class="refresh-btn" @click="loadRecords(true) " v-if="userInfo">
					<text class="refresh-icon">🔄</text>
				</view>
			</view>
		</view>
		
		<view v-if="!userInfo" class="empty-state">
			<text class="empty-text">暂无BMI记录</text>
			<text class="empty-hint">请登录获取记录功能</text>
			<view class="login-button" @click="goToLogin">
				<text class="login-button-text">去登录</text>
			</view>
		</view>
		
		<view v-else-if="records.length === 0" class="empty-state">
			<text class="empty-text">暂无BMI记录</text>
			<text class="empty-hint">使用BMI计算器后，记录会自动保存</text>
		</view>
		
		<template v-else>
			<text class="chart-title">变化趋势图</text>
			<view class="time-selector">
				<view 
					v-for="option in timeOptions" 
					:key="option.value"
					:class="['time-option', { active: selectedTime === option.value }]"
					@click="selectTimePeriod(option.value)"
				>
					{{ option.label }}
				</view>
			</view>
			<view class="records-list">
				<view class="chart-section">
					<view class="chart-container">
						<canvas canvas-id="lineChart" id="lineChart" class="chart-canvas"></canvas>
					</view>
					<view class="legend">
						<view 
							class="legend-item" 
							:class="{ 'legend-disabled': !legendState.weight }"
							@click="toggleLegend('weight')"
						>
							<view class="legend-color" style="background-color: #FF9800;"></view>
							<text class="legend-text">体重(kg)</text>
						</view>
						<view 
							class="legend-item" 
							:class="{ 'legend-disabled': !legendState.bmi }"
							@click="toggleLegend('bmi')"
						>
							<view class="legend-color" style="background-color: #4CAF50;"></view>
							<text class="legend-text">BMI</text>
						</view>
				</view>
			</view>
				<view v-for="record in records" :key="record.date" class="record-item">
					<view class="record-header">
						<text class="date">{{record.date}}</text>
						<text class="delete-btn" @click="deleteRecord(record.date)">删除</text>
					</view>
					<view class="record-info">
						<view class="bmi-value">
							<text class="value">{{record.bmi.toFixed(1)}}</text>
							<text class="label">BMI值</text>
						</view>
						<view class="record-details">
							<text>身高: {{record.height}}cm</text>
							<text>体重: {{record.weight}}kg</text>
							<text>{{record.category}}</text>
						</view>
					</view>
				</view>
			</view>
		</template>
	
	</view>
</template>

<script>
	export default {
		data() {
			return {
				records: [],
				userInfo: null,
				checkins: [],
				timeOptions: [
					{ label: '7天', value: 7 },
					{ label: '30天', value: 30 },
					{ label: '3个月', value: 90 },
					{ label: '1年', value: 365 }
				],
				selectedTime: 30,
				legendState: {
					weight: true,
					bmi: true
				}
			}
		},
		onLoad() {
			this.loadUserInfo();
			this.loadRecords();
		},
		onShow() {
			this.loadUserInfo();
			this.loadRecords();
			this.loadCheckins();
		},
		onReady() {
			if (this.records.length > 0) {
				this.drawChart();
			}
		},
		methods: {
			loadUserInfo() {
				const userInfo = uni.getStorageSync('userInfo');
				if (userInfo) {
					this.userInfo = userInfo;
				} else {
					this.userInfo = null;
				}
			},
			loadRecords(showToast = false) {
				const records = uni.getStorageSync('bmiRecords') || [];
				records.sort((a, b) => new Date(b.date) - new Date(a.date));
				this.records = records;
				if (showToast) {
					uni.showToast({
						title: '记录已更新',
						icon: 'success',
						duration: 1000
					});
				}
				if (records.length > 0) {
					this.$nextTick(() => {
						this.drawChart();
					});
				}
			},
			selectTimePeriod(days) {
				this.selectedTime = days;
				this.$nextTick(() => {
					this.drawChart();
				});
			},
			toggleLegend(type) {
				this.legendState[type] = !this.legendState[type];
				this.$nextTick(() => {
					this.drawChart();
				});
			},
			loadCheckins() {
				const checkins = uni.getStorageSync('checkins') || [];
				this.checkins = checkins;
			},
			isToday(dateStr) {
				const today = new Date().toISOString().split('T')[0];
				return dateStr === today;
			},
			isChecked(dateStr) {
				return this.checkins.includes(dateStr);
			},
			checkIn(dateStr) {
				if (!this.userInfo) {
					uni.showToast({
						title: '请先登录',
						icon: 'none'
					});
					return;
				}
				
				if (this.isChecked(dateStr)) {
					uni.showToast({
						title: '今日已打卡',
						icon: 'none'
					});
					return;
				}
				
				this.checkins.push(dateStr);
				uni.setStorageSync('checkins', this.checkins);
				
				uni.showToast({
					title: '打卡成功',
					icon: 'success'
				});
			},
			goToLogin() {
				uni.switchTab({
					url: '/pages/tools/tools'
				});
			},
			deleteRecord(dateStr) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条记录吗？',
					confirmText: '确定',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							let records = uni.getStorageSync('bmiRecords') || [];
							records = records.filter(r => r.date !== dateStr);
							uni.setStorageSync('bmiRecords', records);
							this.records = records;
							uni.showToast({
								title: '删除成功',
								icon: 'success'
							});
							this.$nextTick(() => {
								this.drawChart();
							});
						}
					}
				});
			},
			drawChart() {
				// 获取canvas容器的实际宽度
				const query = uni.createSelectorQuery().in(this);
				query.select('.chart-canvas').boundingClientRect(rect => {
					if (!rect) return;
					
					const canvas = uni.createCanvasContext('lineChart', this);
					const ctx = canvas;
					
					// 使用容器的实际宽度，最大400px
					const width = Math.min(rect.width, 400);
					const height = 170;
					const padding = 40;
					const chartWidth = width - padding * 2;
					const chartHeight = height - padding * 2;
					
					let records = this.records.slice().reverse();
					
					// 根据选择的时间段过滤数据
					const today = new Date();
					const startDate = new Date(today);
					startDate.setDate(today.getDate() - this.selectedTime);
					
					records = records.filter(r => {
						const recordDate = new Date(r.date);
						return recordDate >= startDate && recordDate <= today;
					});
					
					// 清空画布
					ctx.clearRect(0, 0, width, height);
					
					if (records.length === 0) {
						// 如果没有数据，绘制空状态提示
						ctx.fillStyle = '#999';
						ctx.font = '14px Arial';
						ctx.textAlign = 'center';
						ctx.fillText('该时间段暂无数据', width / 2, height / 2);
						canvas.draw();
						return;
					}
					
					const dates = records.map(r => r.date.substring(5));
					const weights = records.map(r => r.weight);
					const bmis = records.map(r => parseFloat(r.bmi.toFixed(1)));
					
					// 计算体重最大值
					const maxWeight = Math.max(...weights);
					const minWeight = Math.min(...weights);
					const maxBmi = Math.max(...bmis);
					const minBmi = Math.min(...bmis);
					
					// Y轴范围：0到体重最大值
					const maxValue = maxWeight;
					const minValue = 0;
					
					const xStep = chartWidth / (records.length - 1 ||1);
					
					function getYWeight(value) {
						return chartHeight - ((value - minValue) / (maxValue - minValue || 1)) * chartHeight;
					}
					
					function getYBMI(value) {
						return chartHeight - ((value - minValue) / (maxValue - minValue || 1)) * chartHeight;
					}
					
					function drawLine(data, getY, color, width) {
						ctx.beginPath();
						ctx.strokeStyle = color;
						ctx.lineWidth = width;
						ctx.setLineDash([]);
						for (let i = 0; i < data.length; i++) {
							const x = padding + i * xStep;
							const y = padding + getY(data[i]);
							if (i === 0) {
								ctx.moveTo(x, y);
							} else {
								ctx.lineTo(x, y);
							}
						}
						ctx.stroke();
					}
					
					function drawDots(data, getY, color) {
						for (let i = 0; i < data.length; i++) {
							const x = padding + i * xStep;
							const y = padding + getY(data[i]);
							ctx.beginPath();
							ctx.arc(x, y, 3, 0, 2 * Math.PI);
							ctx.fillStyle = color;
							ctx.fill();
						}
					}
					
					// 绘制网格线
					ctx.strokeStyle = '#eee';
					ctx.lineWidth = 1;
					for (let i = 0; i <= 10; i++) {
						const y = padding + (chartHeight / 10) * i;
						ctx.beginPath();
						ctx.moveTo(padding, y);
						ctx.lineTo(width - padding, y);
						ctx.stroke();
					}
					
					// 绘制体重折线
					if (this.legendState.weight) {
						drawLine(weights, getYWeight, '#FF9800', 2);
						drawDots(weights, getYWeight, '#FF9800');
					}
					
					// 绘制BMI折线
					if (this.legendState.bmi) {
						drawLine(bmis, getYBMI, '#4CAF50', 2);
						drawDots(bmis, getYBMI, '#4CAF50');
					}
					
					// 绘制Y轴刻度（自适应）
					ctx.fillStyle = '#666';
					ctx.font = '10px Arial';
					ctx.textAlign = 'right';
					for (let i = 0; i <= 10; i++) {
						const y = padding + (chartHeight / 10) * i;
						const value = maxValue - (maxValue - minValue) / 10 * i;
						ctx.fillText(value.toFixed(1), padding - 5, y + 4);
					}
					
					// 绘制X轴日期
					ctx.fillStyle = '#666';
					ctx.font = '10px Arial';
					ctx.textAlign = 'center';
					
					// 根据数据点数量调整X轴显示间隔
					let step = 1;
					if (records.length > 10) {
						step = Math.ceil(records.length / 10);
					}
					
					for (let i = 0; i < dates.length; i += step) {
						const x = padding + i * xStep;
						ctx.fillText(dates[i], x, height - 10);
					}
					
					canvas.draw();
				}).exec();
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
		width: 100%;
		max-width: 600rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.header-right {
		display: flex;
		align-items: center;
		gap: 20rpx;
	}

	.title {
		font-size: 48rpx;
		font-weight: bold;
		color: #333;
	}

	.user-info {
		display: flex;
		align-items: center;
	}

	.avatar {
		width: 60rpx;
		height: 60rpx;
		border-radius: 50%;
		margin-right: 10rpx;
	}

	.user-name {
		font-size: 24rpx;
		color: #666;
	}

	.refresh-btn {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #f9f9f9;
		border-radius: 50%;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.refresh-btn:hover {
		background-color: #e0e0e0;
	}

	.refresh-icon {
		font-size: 32rpx;
	}

	.empty-state {
		text-align: center;
		margin-top: 200rpx;
	}

	.empty-text {
		font-size: 32rpx;
		color: #666;
		margin-bottom: 20rpx;
	}

	.empty-hint {
			font-size: 24rpx;
			color: #999;
			margin-bottom: 30rpx;
		}

		.login-button {
			margin-top: 20rpx;
			padding: 20rpx 60rpx;
			background-color: #4CAF50;
			color: white;
			border-radius: 25rpx;
			text-align: center;
			width: 200rpx;
			margin: 30rpx auto 0;
		}

		.login-button-text {
			font-size: 24rpx;
			font-weight: bold;
		}

	.chart-section {
		width: 100%;
		background-color: #f9f9f9;
		border-radius: 20rpx;
		margin-bottom: 30rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
	}

	.chart-title {
		display: block;
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 20rpx;
	}

	.time-selector {
		display: flex;
		justify-content: center;
		gap: 15rpx;
		margin-bottom: 20rpx;
		flex-wrap: wrap;
	}

	.time-option {
		padding: 10rpx 25rpx;
		background-color: #f0f0f0;
		border-radius: 20rpx;
		font-size: 24rpx;
		color: #666;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.time-option.active {
		background-color: #4CAF50;
		color: white;
	}

	.chart-container {
		width: 100%;
		max-width: 640rpx;
		height: 300rpx;
	}

	.chart-canvas {
		width: 100%;
		height: 100%;
	}

	.legend {
		display: flex;
		justify-content: center;
		gap: 30rpx;
		margin-top: 20rpx;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 10rpx;
		padding: 10rpx 20rpx;
		border-radius: 20rpx;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.legend-item:active {
		transform: scale(0.95);
	}

	.legend-disabled {
		opacity: 0.4;
	}

	.legend-color {
		width: 24rpx;
		height: 24rpx;
		border-radius: 50%;
	}

	.legend-text {
		font-size: 22rpx;
		color: #666;
	}

	.records-list {
		width: 100%;
	}

	.record-item {
		background-color: #f9f9f9;
		border-radius: 20rpx;
		padding: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
		animation: fadeIn 0.3s ease-in-out;
	}

	.record-date {
		margin-bottom: 20rpx;
		border-bottom: 1rpx solid #eee;
		padding-bottom: 10rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	
	.record-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 20rpx;
		border-bottom: 1rpx solid #eee;
		padding-bottom: 10rpx;
	}
	
	.delete-btn {
		font-size: 24rpx;
		color: #ff5252;
		padding: 5rpx 15rpx;
	}
	
	.date {
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
	}

	.checkin-section {
		margin-left: 20rpx;
	}

	.checkin-btn {
		padding: 8rpx 20rpx;
		font-size: 20rpx;
		border-radius: 20rpx;
		background-color: #4CAF50;
		color: white;
		border: none;
	}

	.checkin-btn.checked {
		background-color: #9E9E9E;
	}

	.record-info {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.bmi-value {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.value {
		font-size: 48rpx;
		font-weight: bold;
		color: #4CAF50;
		margin-bottom: 5rpx;
	}

	.label {
		font-size: 20rpx;
		color: #666;
	}

	.record-details {
		flex: 1;
		margin-left: 30rpx;
	}

	.record-details text {
		display: block;
		font-size: 24rpx;
		color: #666;
		margin-bottom: 5rpx;
	}

	.login-hint {
		margin-top: 40rpx;
		text-align: center;
	}

	.hint-text {
		font-size: 24rpx;
		color: #666;
		margin-bottom: 20rpx;
	}

	.login-btn {
		padding: 15rpx 40rpx;
		background-color: #4CAF50;
		color: white;
		border: none;
		border-radius: 25rpx;
		font-size: 24rpx;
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
</style>