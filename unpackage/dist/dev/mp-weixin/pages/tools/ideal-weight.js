"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      height: "",
      gender: "male",
      showResult: false,
      idealWeightMin: 0,
      idealWeightMax: 0,
      standardWeight: 0,
      formula: "",
      suggestion: ""
    };
  },
  methods: {
    goBack() {
      common_vendor.index.navigateBack();
    },
    calculateIdealWeight() {
      if (!this.height || this.height <= 0) {
        common_vendor.index.showToast({
          title: "请输入有效的身高",
          icon: "none"
        });
        return;
      }
      if (this.gender === "male") {
        this.standardWeight = (this.height - 80) * 0.7;
        this.formula = "(身高cm - 80) × 0.7";
      } else {
        this.standardWeight = (this.height - 70) * 0.6;
        this.formula = "(身高cm - 70) × 0.6";
      }
      this.idealWeightMin = this.standardWeight * 0.9;
      this.idealWeightMax = this.standardWeight * 1.1;
      this.generateSuggestion();
      this.showResult = true;
    },
    generateSuggestion() {
      if (this.gender === "male") {
        this.suggestion = "保持健康的生活方式，合理饮食，适量运动，有助于维持理想体重。";
      } else {
        this.suggestion = "保持健康的生活方式，均衡饮食，适量运动，有助于维持理想体重。";
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goBack && $options.goBack(...args)),
    b: $data.height,
    c: common_vendor.o(($event) => $data.height = $event.detail.value),
    d: $data.gender === "male" ? 1 : "",
    e: common_vendor.o(($event) => $data.gender = "male"),
    f: $data.gender === "female" ? 1 : "",
    g: common_vendor.o(($event) => $data.gender = "female"),
    h: common_vendor.o((...args) => $options.calculateIdealWeight && $options.calculateIdealWeight(...args)),
    i: $data.showResult
  }, $data.showResult ? {
    j: common_vendor.t($data.idealWeightMin.toFixed(1)),
    k: common_vendor.t($data.idealWeightMax.toFixed(1)),
    l: common_vendor.t($data.standardWeight.toFixed(1)),
    m: common_vendor.t($data.formula),
    n: common_vendor.t($data.suggestion)
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/tools/ideal-weight.js.map
