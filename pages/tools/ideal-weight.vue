<template>
	<view class="content">
		<view class="header">
			<view class="back-btn" @click="goBack">
				<text class="back-icon">←</text>
			</view>
			<text class="title">理想体重计算器</text>
			<view class="placeholder"></view>
		</view>
		
		<view class="calculator">
			<view class="input-section">
				<view class="input-item">
					<text class="label">身高 (cm)</text>
					<input 
						v-model="height" 
						type="number" 
						placeholder="请输入身高" 
						class="input"
					>
					</input>
				</view>
				
				<view class="input-item">
					<text class="label">性别</text>
					<view class="gender-selector">
						<view 
							:class="{active: gender === 'male'}" 
							class="gender-option"
							@click="gender = 'male'"
						>
							<text>男</text>
						</view>
						<view 
							:class="{active: gender === 'female'}" 
							class="gender-option"
							@click="gender = 'female'"
						>
							<text>女</text>
						</view>
					</view>
				</view>
			</view>
			
			<button @click="calculateIdealWeight" class="calculate-btn">
				计算理想体重
			</button>
			
			<view v-if="showResult" class="result-section">
				<view class="result-card">
					<text class="result-title">计算结果</text>
					
					<view class="result-item">
						<text class="result-label">理想体重范围</text>
						<text class="result-value">{{idealWeightMin.toFixed(1)}} - {{idealWeightMax.toFixed(1)}} kg</text>
					</view>
					
					<view class="result-item">
						<text class="result-label">标准体重</text>
						<text class="result-value">{{standardWeight.toFixed(1)}} kg</text>
					</view>
					
					<view class="result-item">
						<text class="result-label">计算公式</text>
						<text class="result-formula">{{formula}}</text>
					</view>
					
					<view class="suggestion">
						<text class="suggestion-title">健康建议</text>
						<text class="suggestion-text">{{suggestion}}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				height: '',
				gender: 'male',
				showResult: false,
				idealWeightMin: 0,
				idealWeightMax: 0,
				standardWeight: 0,
				formula: '',
				suggestion: ''
			}
		},
		methods: {
			goBack() {
				uni.navigateBack();
			},
			calculateIdealWeight() {
				if (!this.height || this.height <= 0) {
					uni.showToast({
						title: '请输入有效的身高',
						icon: 'none'
					});
					return;
				}
				
				// 计算标准体重和理想体重范围
				if (this.gender === 'male') {
					// 男性：标准体重(kg) = (身高cm - 80) × 0.7
					this.standardWeight = (this.height - 80) * 0.7;
					this.formula = '(身高cm - 80) × 0.7';
				} else {
					// 女性：标准体重(kg) = (身高cm - 70) × 0.6
					this.standardWeight = (this.height - 70) * 0.6;
					this.formula = '(身高cm - 70) × 0.6';
				}
				
				// 理想体重范围：标准体重 ± 10%
				this.idealWeightMin = this.standardWeight * 0.9;
				this.idealWeightMax = this.standardWeight * 1.1;
				
				// 生成健康建议
				this.generateSuggestion();
				
				this.showResult = true;
			},
			generateSuggestion() {
				if (this.gender === 'male') {
					this.suggestion = '保持健康的生活方式，合理饮食，适量运动，有助于维持理想体重。';
				} else {
					this.suggestion = '保持健康的生活方式，均衡饮食，适量运动，有助于维持理想体重。';
				}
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
		width: 100%;
		max-width: 600rpx;
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 60rpx;
		margin-bottom: 60rpx;
	}

	.back-btn {
		width: 60rpx;
		height: 60rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #f9f9f9;
		border-radius: 50%;
		cursor: pointer;
	}

	.back-icon {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}

	.title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
	}

	.placeholder {
		width: 60rpx;
	}

	.calculator {
		width: 100%;
		max-width: 600rpx;
	}

	.input-section {
		background-color: #f9f9f9;
		border-radius: 20rpx;
		padding: 30rpx;
		margin-bottom: 30rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
	}

	.input-item {
		margin-bottom: 30rpx;
	}

	.input-item:last-child {
		margin-bottom: 0;
	}

	.label {
		display: block;
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 15rpx;
	}

	.input {
		width: 100%;
		height: 80rpx;
		background-color: white;
		border-radius: 10rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		border: 1rpx solid #ddd;
	}

	.gender-selector {
		display: flex;
		gap: 20rpx;
	}

	.gender-option {
		flex: 1;
		height: 80rpx;
		background-color: white;
		border-radius: 10rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 28rpx;
		border: 1rpx solid #ddd;
		cursor: pointer;
		transition: all 0.3s ease;
	}

	.gender-option.active {
		background-color: #4CAF50;
		color: white;
		border-color: #4CAF50;
	}

	.calculate-btn {
		width: 100%;
		height: 90rpx;
		background-color: #4CAF50;
		color: white;
		border: none;
		border-radius: 20rpx;
		font-size: 32rpx;
		font-weight: bold;
		margin-bottom: 30rpx;
		transition: all 0.3s ease;
	}

	.calculate-btn:hover {
		background-color: #45a049;
	}

	.result-section {
		animation: fadeIn 0.5s ease-in-out;
	}

	.result-card {
		background-color: #f9f9f9;
		border-radius: 20rpx;
		padding: 30rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
	}

	.result-title {
		display: block;
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 30rpx;
		text-align: center;
	}

	.result-item {
		margin-bottom: 25rpx;
		padding-bottom: 25rpx;
		border-bottom: 1rpx solid #eee;
	}

	.result-item:last-child {
		margin-bottom: 0;
		padding-bottom: 0;
		border-bottom: none;
	}

	.result-label {
		display: block;
		font-size: 24rpx;
		color: #666;
		margin-bottom: 10rpx;
	}

	.result-value {
		display: block;
		font-size: 36rpx;
		font-weight: bold;
		color: #4CAF50;
	}

	.result-formula {
		display: block;
		font-size: 24rpx;
		color: #666;
		font-style: italic;
	}

	.suggestion {
		margin-top: 30rpx;
		padding-top: 30rpx;
		border-top: 1rpx solid #eee;
	}

	.suggestion-title {
		display: block;
		font-size: 28rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 15rpx;
	}

	.suggestion-text {
		display: block;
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
</style>