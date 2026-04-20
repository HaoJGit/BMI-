"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const db = common_vendor.tr.database();
const _sfc_main = {
  data() {
    return {
      height: "",
      weight: "",
      bmi: 0,
      showResult: false,
      progressWidth: 0,
      progressColor: "#4CAF50",
      suggestion: ""
    };
  },
  onLoad() {
    this.loadSavedInput();
  },
  methods: {
    loadSavedInput() {
      const savedHeight = common_vendor.index.getStorageSync("savedHeight");
      const savedWeight = common_vendor.index.getStorageSync("savedWeight");
      if (savedHeight) {
        this.height = savedHeight;
      }
      if (savedWeight) {
        this.weight = savedWeight;
      }
    },
    saveInput() {
      if (this.height) {
        common_vendor.index.setStorageSync("savedHeight", this.height);
      }
      if (this.weight) {
        common_vendor.index.setStorageSync("savedWeight", this.weight);
      }
    },
    calculateBMI() {
      if (!this.height || !this.weight) {
        common_vendor.index.showToast({
          title: "请输入身高和体重",
          icon: "none"
        });
        return;
      }
      this.saveInput();
      const heightInMeters = this.height / 100;
      this.bmi = this.weight / (heightInMeters * heightInMeters);
      this.showResult = true;
      let category = "";
      if (this.bmi < 18.5) {
        this.progressWidth = 25;
        this.progressColor = "#2196F3";
        this.suggestion = "您的体重偏瘦，建议适当增加营养摄入，保持均衡饮食，适当进行力量训练。";
        category = "偏瘦";
      } else if (this.bmi < 24) {
        this.progressWidth = 50;
        this.progressColor = "#4CAF50";
        this.suggestion = "您的体重正常，继续保持健康的生活方式和均衡的饮食。";
        category = "正常";
      } else if (this.bmi < 28) {
        this.progressWidth = 75;
        this.progressColor = "#FFC107";
        this.suggestion = "您的体重偏胖，建议控制饮食，增加运动量，保持健康的生活习惯。";
        category = "偏胖";
      } else {
        this.progressWidth = 100;
        this.progressColor = "#F44336";
        this.suggestion = "您的体重肥胖，建议咨询医生或营养师，制定科学的减肥计划，增加运动量。";
        category = "肥胖";
      }
      this.saveRecord(category);
    },
    saveRecord(category) {
      const today = /* @__PURE__ */ new Date();
      const dateStr = today.toISOString().split("T")[0];
      const newRecord = {
        date: dateStr,
        bmi: this.bmi,
        height: this.height,
        weight: this.weight,
        category
      };
      this.saveToLocal(dateStr, newRecord);
      this.saveToCloud(dateStr, newRecord);
    },
    saveToCloud(dateStr, record) {
      db.collection("BMI记录").where({
        date: dateStr
      }).get().then((res) => {
        if (res.result.data && res.result.data.length > 0) {
          const recordId = res.result.data[0]._id;
          db.collection("BMI记录").doc(recordId).update(record).then((updateRes) => {
            common_vendor.index.__f__("log", "at pages/index/index.vue:165", "云端记录更新成功");
            common_vendor.index.showToast({
              title: "记录已保存",
              icon: "success"
            });
          }).catch((err) => {
            common_vendor.index.__f__("error", "at pages/index/index.vue:171", "云端记录更新失败", err);
            common_vendor.index.showToast({
              title: "云端保存失败",
              icon: "none"
            });
          });
        } else {
          db.collection("BMI记录").add(record).then((addRes) => {
            common_vendor.index.__f__("log", "at pages/index/index.vue:180", "云端记录添加成功");
            common_vendor.index.showToast({
              title: "记录已保存",
              icon: "success"
            });
          }).catch((err) => {
            common_vendor.index.__f__("error", "at pages/index/index.vue:186", "云端记录添加失败", err);
            common_vendor.index.showToast({
              title: "云端保存失败",
              icon: "none"
            });
          });
        }
      }).catch((err) => {
        common_vendor.index.__f__("error", "at pages/index/index.vue:194", "查询云端记录失败", err);
        db.collection("BMI记录").add(record).then((addRes) => {
          common_vendor.index.__f__("log", "at pages/index/index.vue:197", "云端记录添加成功");
          common_vendor.index.showToast({
            title: "记录已保存",
            icon: "success"
          });
        }).catch((addErr) => {
          common_vendor.index.__f__("error", "at pages/index/index.vue:203", "云端记录添加失败", addErr);
          common_vendor.index.showToast({
            title: "云端保存失败",
            icon: "none"
          });
        });
      });
    },
    saveToLocal(dateStr, record) {
      let records = common_vendor.index.getStorageSync("bmiRecords") || [];
      const todayIndex = records.findIndex((r) => r.date === dateStr);
      if (todayIndex !== -1) {
        records[todayIndex] = record;
        common_vendor.index.__f__("log", "at pages/index/index.vue:221", "更新当天记录:", record);
      } else {
        records.push(record);
        common_vendor.index.__f__("log", "at pages/index/index.vue:225", "添加新记录:", record);
      }
      common_vendor.index.setStorageSync("bmiRecords", records);
      common_vendor.index.__f__("log", "at pages/index/index.vue:230", "本地存储已更新，当前记录数:", records.length);
    },
    resetForm() {
      this.height = "";
      this.weight = "";
      this.bmi = 0;
      this.showResult = false;
      this.progressWidth = 0;
      this.progressColor = "#4CAF50";
      this.suggestion = "";
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.height,
    b: common_vendor.o(($event) => $data.height = $event.detail.value),
    c: $data.weight,
    d: common_vendor.o(($event) => $data.weight = $event.detail.value),
    e: common_vendor.o((...args) => $options.calculateBMI && $options.calculateBMI(...args)),
    f: common_vendor.o((...args) => $options.resetForm && $options.resetForm(...args)),
    g: $data.showResult
  }, $data.showResult ? {
    h: common_vendor.t($data.bmi.toFixed(1)),
    i: $data.progressWidth + "%",
    j: $data.progressColor,
    k: common_vendor.t($data.suggestion)
  } : {}, {
    l: common_assets._imports_0
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
