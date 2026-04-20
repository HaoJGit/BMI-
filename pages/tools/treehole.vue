<template>
	<view class="content">
		<view class="header">
			<text class="title">树洞倾诉</text>
		</view>
		
		<view class="treehole-container">
			<view class="mood-selector">
				<text class="section-title">今天的心情</text>
				<view class="mood-list">
					<view 
						v-for="mood in moodList" 
						:key="mood.value"
						:class="['mood-item', { active: selectedMood === mood.value }]"
						@click="selectMood(mood.value)"
					>
						<text class="mood-emoji">{{ mood.emoji }}</text>
						<text class="mood-label">{{ mood.label }}</text>
					</view>
				</view>
			</view>
			
			<view class="input-section">
				<text class="section-title">倾诉内容</text>
				<textarea 
					class="content-input" 
					v-model="content" 
					placeholder="在这里写下你的心事..."
					maxlength="500"
				></textarea>
				<text class="word-count">{{ content.length }}/500</text>
			</view>
			
			<view class="action-buttons">
				<button class="save-btn" @click="saveConfession">保存倾诉</button>
				<button class="clear-btn" @click="clearContent">清空</button>
			</view>
			
			<view class="history-section" v-if="confessions.length > 0">
				<text class="section-title">倾诉记录</text>
				<view 
					v-for="(item, index) in confessions" 
					:key="index"
					class="history-item"
				>
					<view class="history-header">
						<view class="history-left">
							<text class="history-emoji">{{ item.moodEmoji }}</text>
							<text class="history-date">{{ item.date }}</text>
						</view>
						<text class="delete-btn" @click="deleteConfession(index)">删除</text>
					</view>
					<text class="history-content">{{ item.content }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				content: '',
				selectedMood: null,
				moodList: [
					{ emoji: '😊', label: '开心', value: 'happy' },
					{ emoji: '😢', label: '难过', value: 'sad' },
					{ emoji: '😡', label: '生气', value: 'angry' },
					{ emoji: '😰', label: '焦虑', value: 'anxious' },
					{ emoji: '😴', label: '疲惫', value: 'tired' },
					{ emoji: '🤗', label: '温暖', value: 'warm' },
					{ emoji: '🤔', label: '迷茫', value: 'confused' },
					{ emoji: '😌', label: '平静', value: 'calm' }
				],
				confessions: []
			}
		},
		onLoad() {
			this.loadConfessions();
		},
		methods: {
			selectMood(mood) {
				this.selectedMood = mood;
			},
			saveConfession() {
				if (!this.content.trim()) {
					uni.showToast({
						title: '请输入倾诉内容',
						icon: 'none'
					});
					return;
				}
				
				if (!this.selectedMood) {
					uni.showToast({
						title: '请选择心情',
						icon: 'none'
					});
					return;
				}
				
				const moodInfo = this.moodList.find(m => m.value === this.selectedMood);
				
				const confession = {
					date: new Date().toLocaleString('zh-CN'),
					moodEmoji: moodInfo.emoji,
					mood: this.selectedMood,
					content: this.content.trim()
				};
				
				this.confessions.unshift(confession);
				uni.setStorageSync('confessions', this.confessions);
				
				uni.showToast({
					title: '保存成功',
					icon: 'success'
				});
				
				this.content = '';
				this.selectedMood = null;
			},
			clearContent() {
				this.content = '';
				this.selectedMood = null;
			},
			loadConfessions() {
				const confessions = uni.getStorageSync('confessions') || [];
				this.confessions = confessions;
			},
			deleteConfession(index) {
				uni.showModal({
					title: '确认删除',
					content: '确定要删除这条倾诉记录吗？',
					confirmText: '确定',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							this.confessions.splice(index, 1);
							uni.setStorageSync('confessions', this.confessions);
							uni.showToast({
								title: '删除成功',
								icon: 'success'
							});
						}
					}
				});
			}
		}
	}
</script>

<style>
	.content {
		padding: 30rpx;
		min-height: 100vh;
		background-color: #f5f5f5;
	}
	
	.header {
		text-align: center;
		margin-bottom: 40rpx;
	}
	
	.title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
	}
	
	.treehole-container {
		background-color: #fff;
		border-radius: 20rpx;
		padding: 30rpx;
	}
	
	.section-title {
		font-size: 28rpx;
		color: #666;
		margin-bottom: 20rpx;
		display: block;
	}
	
	.mood-selector {
		margin-bottom: 40rpx;
	}
	
	.mood-list {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
	}
	
	.mood-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 20rpx;
		border-radius: 15rpx;
		background-color: #f5f5f5;
		width: 100rpx;
		transition: all 0.3s ease;
	}
	
	.mood-item.active {
		background-color: #E8F5E9;
		transform: scale(1.1);
	}
	
	.mood-emoji {
		font-size: 40rpx;
		margin-bottom: 8rpx;
	}
	
	.mood-label {
		font-size: 22rpx;
		color: #666;
	}
	
	.input-section {
		margin-bottom: 30rpx;
		position: relative;
	}
	
	.content-input {
		width: 100%;
		height: 200rpx;
		background-color: #f9f9f9;
		border-radius: 15rpx;
		padding: 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}
	
	.word-count {
		position: absolute;
		right: 20rpx;
		bottom: 10rpx;
		font-size: 22rpx;
		color: #999;
	}
	
	.action-buttons {
		display: flex;
		gap: 20rpx;
		margin-bottom: 40rpx;
	}
	
	.save-btn {
		flex: 1;
		background-color: #4CAF50;
		color: #fff;
		border-radius: 40rpx;
		font-size: 28rpx;
	}
	
	.clear-btn {
		width: 150rpx;
		background-color: #f0f0f0;
		color: #666;
		border-radius: 40rpx;
		font-size: 28rpx;
	}
	
	.history-section {
		border-top: 1px solid #eee;
		padding-top: 30rpx;
	}
	
	.history-item {
		background-color: #f9f9f9;
		border-radius: 15rpx;
		padding: 25rpx;
		margin-bottom: 20rpx;
	}
	
	.history-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 15rpx;
	}
	
	.history-left {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}
	
	.delete-btn {
		font-size: 24rpx;
		color: #ff5252;
		padding: 5rpx 15rpx;
	}
	
	.history-emoji {
		font-size: 32rpx;
	}
	
	.history-date {
		font-size: 22rpx;
		color: #999;
	}
	
	.history-content {
		font-size: 26rpx;
		color: #333;
		line-height: 1.6;
	}
</style>
