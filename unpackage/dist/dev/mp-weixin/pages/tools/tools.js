"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      userInfo: null
    };
  },
  onLoad() {
    this.checkLoginStatus();
  },
  methods: {
    navigateToBmi() {
      common_vendor.index.switchTab({
        url: "/pages/index/index"
      });
    },
    navigateToIdealWeight() {
      common_vendor.index.navigateTo({
        url: "/pages/tools/ideal-weight"
      });
    },
    wechatLogin() {
      common_vendor.index.showLoading({
        title: "登录中..."
      });
      common_vendor.index.login({
        provider: "weixin",
        success: (loginRes) => {
          common_vendor.index.__f__("log", "at pages/tools/tools.vue:105", "微信登录成功", loginRes);
          if (!loginRes.code) {
            common_vendor.index.hideLoading();
            common_vendor.index.showToast({
              title: "登录失败：未获取到code",
              icon: "none"
            });
            return;
          }
          common_vendor.index.getUserInfo({
            provider: "weixin",
            success: (infoRes) => {
              common_vendor.index.__f__("log", "at pages/tools/tools.vue:121", "获取用户信息成功", infoRes);
              this.userInfo = infoRes.userInfo;
              common_vendor.index.setStorageSync("userInfo", infoRes.userInfo);
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({
                title: "登录成功",
                icon: "success"
              });
            },
            fail: (err) => {
              common_vendor.index.__f__("error", "at pages/tools/tools.vue:132", "获取用户信息失败", err);
              common_vendor.index.hideLoading();
              common_vendor.index.showToast({
                title: "获取用户信息失败",
                icon: "none"
              });
            }
          });
        },
        fail: (err) => {
          common_vendor.index.__f__("error", "at pages/tools/tools.vue:142", "微信登录失败", err);
          common_vendor.index.hideLoading();
          common_vendor.index.showToast({
            title: "登录失败",
            icon: "none"
          });
        }
      });
    },
    checkLoginStatus() {
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (userInfo) {
        this.userInfo = userInfo;
      }
    },
    clearLocalData() {
      common_vendor.index.showModal({
        title: "确认清空",
        content: "确定要清空所有本地数据吗？此操作不可恢复。",
        confirmText: "确定",
        cancelText: "取消",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("bmiRecords");
            common_vendor.index.removeStorageSync("checkins");
            common_vendor.index.removeStorageSync("savedHeight");
            common_vendor.index.removeStorageSync("savedWeight");
            common_vendor.index.showToast({
              title: "本地数据已清空",
              icon: "success"
            });
          }
        }
      });
    },
    generateTestData() {
      common_vendor.index.showModal({
        title: "确认生成",
        content: "确定要生成1年的测试数据吗？这将覆盖现有的BMI记录。",
        confirmText: "确定",
        cancelText: "取消",
        success: (res) => {
          if (res.confirm) {
            const records = [];
            const today = /* @__PURE__ */ new Date();
            let baseHeight = 175;
            let baseWeight = 70;
            for (let i = 364; i >= 0; i--) {
              const date = new Date(today);
              date.setDate(today.getDate() - i);
              const dateStr = date.toISOString().split("T")[0];
              const weightChange = (Math.random() - 0.5) * 2;
              const weight = parseFloat((baseWeight + weightChange).toFixed(1));
              const heightInMeters = baseHeight / 100;
              const bmi = parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(1));
              let category = "";
              if (bmi < 18.5) {
                category = "偏瘦";
              } else if (bmi < 24) {
                category = "正常";
              } else if (bmi < 28) {
                category = "偏胖";
              } else {
                category = "肥胖";
              }
              records.push({
                date: dateStr,
                height: baseHeight,
                weight,
                bmi,
                category
              });
              baseWeight = weight;
            }
            common_vendor.index.setStorageSync("bmiRecords", records);
            common_vendor.index.showToast({
              title: "已生成1年测试数据",
              icon: "success"
            });
          }
        }
      });
    },
    logout() {
      common_vendor.index.showModal({
        title: "确认退出",
        content: "确定要退出登录吗？",
        confirmText: "确定",
        cancelText: "取消",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.removeStorageSync("userInfo");
            common_vendor.index.showToast({
              title: "已退出登录",
              icon: "success"
            });
            this.userInfo = null;
            common_vendor.index.switchTab({
              url: "/pages/records/records"
            });
          }
        }
      });
    },
    navigateToTreehole() {
      common_vendor.index.navigateTo({
        url: "/pages/tools/treehole"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.wechatLogin && $options.wechatLogin(...args)),
    b: common_vendor.o((...args) => $options.navigateToBmi && $options.navigateToBmi(...args)),
    c: common_vendor.o((...args) => $options.navigateToTreehole && $options.navigateToTreehole(...args)),
    d: common_vendor.o((...args) => $options.navigateToIdealWeight && $options.navigateToIdealWeight(...args)),
    e: $data.userInfo
  }, $data.userInfo ? {
    f: common_vendor.o((...args) => $options.logout && $options.logout(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/tools/tools.js.map
