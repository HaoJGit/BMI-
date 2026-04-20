"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      content: "",
      selectedMood: null,
      moodList: [
        { emoji: "😊", label: "开心", value: "happy" },
        { emoji: "😢", label: "难过", value: "sad" },
        { emoji: "😡", label: "生气", value: "angry" },
        { emoji: "😰", label: "焦虑", value: "anxious" },
        { emoji: "😴", label: "疲惫", value: "tired" },
        { emoji: "🤗", label: "温暖", value: "warm" },
        { emoji: "🤔", label: "迷茫", value: "confused" },
        { emoji: "😌", label: "平静", value: "calm" }
      ],
      confessions: []
    };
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
        common_vendor.index.showToast({
          title: "请输入倾诉内容",
          icon: "none"
        });
        return;
      }
      if (!this.selectedMood) {
        common_vendor.index.showToast({
          title: "请选择心情",
          icon: "none"
        });
        return;
      }
      const moodInfo = this.moodList.find((m) => m.value === this.selectedMood);
      const confession = {
        date: (/* @__PURE__ */ new Date()).toLocaleString("zh-CN"),
        moodEmoji: moodInfo.emoji,
        mood: this.selectedMood,
        content: this.content.trim()
      };
      this.confessions.unshift(confession);
      common_vendor.index.setStorageSync("confessions", this.confessions);
      common_vendor.index.showToast({
        title: "保存成功",
        icon: "success"
      });
      this.content = "";
      this.selectedMood = null;
    },
    clearContent() {
      this.content = "";
      this.selectedMood = null;
    },
    loadConfessions() {
      const confessions = common_vendor.index.getStorageSync("confessions") || [];
      this.confessions = confessions;
    },
    deleteConfession(index) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条倾诉记录吗？",
        confirmText: "确定",
        cancelText: "取消",
        success: (res) => {
          if (res.confirm) {
            this.confessions.splice(index, 1);
            common_vendor.index.setStorageSync("confessions", this.confessions);
            common_vendor.index.showToast({
              title: "删除成功",
              icon: "success"
            });
          }
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.f($data.moodList, (mood, k0, i0) => {
      return {
        a: common_vendor.t(mood.emoji),
        b: common_vendor.t(mood.label),
        c: mood.value,
        d: common_vendor.n({
          active: $data.selectedMood === mood.value
        }),
        e: common_vendor.o(($event) => $options.selectMood(mood.value), mood.value)
      };
    }),
    b: $data.content,
    c: common_vendor.o(($event) => $data.content = $event.detail.value),
    d: common_vendor.t($data.content.length),
    e: common_vendor.o((...args) => $options.saveConfession && $options.saveConfession(...args)),
    f: common_vendor.o((...args) => $options.clearContent && $options.clearContent(...args)),
    g: $data.confessions.length > 0
  }, $data.confessions.length > 0 ? {
    h: common_vendor.f($data.confessions, (item, index, i0) => {
      return {
        a: common_vendor.t(item.moodEmoji),
        b: common_vendor.t(item.date),
        c: common_vendor.o(($event) => $options.deleteConfession(index), index),
        d: common_vendor.t(item.content),
        e: index
      };
    })
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/tools/treehole.js.map
