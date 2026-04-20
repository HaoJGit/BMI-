"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  data() {
    return {
      records: [],
      userInfo: null,
      checkins: [],
      timeOptions: [
        { label: "7天", value: 7 },
        { label: "30天", value: 30 },
        { label: "3个月", value: 90 },
        { label: "1年", value: 365 }
      ],
      selectedTime: 30,
      legendState: {
        weight: true,
        bmi: true
      }
    };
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
      const userInfo = common_vendor.index.getStorageSync("userInfo");
      if (userInfo) {
        this.userInfo = userInfo;
      } else {
        this.userInfo = null;
      }
    },
    loadRecords(showToast = false) {
      const records = common_vendor.index.getStorageSync("bmiRecords") || [];
      records.sort((a, b) => new Date(b.date) - new Date(a.date));
      this.records = records;
      if (showToast) {
        common_vendor.index.showToast({
          title: "记录已更新",
          icon: "success",
          duration: 1e3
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
      const checkins = common_vendor.index.getStorageSync("checkins") || [];
      this.checkins = checkins;
    },
    isToday(dateStr) {
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      return dateStr === today;
    },
    isChecked(dateStr) {
      return this.checkins.includes(dateStr);
    },
    checkIn(dateStr) {
      if (!this.userInfo) {
        common_vendor.index.showToast({
          title: "请先登录",
          icon: "none"
        });
        return;
      }
      if (this.isChecked(dateStr)) {
        common_vendor.index.showToast({
          title: "今日已打卡",
          icon: "none"
        });
        return;
      }
      this.checkins.push(dateStr);
      common_vendor.index.setStorageSync("checkins", this.checkins);
      common_vendor.index.showToast({
        title: "打卡成功",
        icon: "success"
      });
    },
    goToLogin() {
      common_vendor.index.switchTab({
        url: "/pages/tools/tools"
      });
    },
    deleteRecord(dateStr) {
      common_vendor.index.showModal({
        title: "确认删除",
        content: "确定要删除这条记录吗？",
        confirmText: "确定",
        cancelText: "取消",
        success: (res) => {
          if (res.confirm) {
            let records = common_vendor.index.getStorageSync("bmiRecords") || [];
            records = records.filter((r) => r.date !== dateStr);
            common_vendor.index.setStorageSync("bmiRecords", records);
            this.records = records;
            common_vendor.index.showToast({
              title: "删除成功",
              icon: "success"
            });
            this.$nextTick(() => {
              this.drawChart();
            });
          }
        }
      });
    },
    drawChart() {
      const query = common_vendor.index.createSelectorQuery().in(this);
      query.select(".chart-canvas").boundingClientRect((rect) => {
        if (!rect)
          return;
        const canvas = common_vendor.index.createCanvasContext("lineChart", this);
        const ctx = canvas;
        const width = Math.min(rect.width, 400);
        const height = 170;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        let records = this.records.slice().reverse();
        const today = /* @__PURE__ */ new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() - this.selectedTime);
        records = records.filter((r) => {
          const recordDate = new Date(r.date);
          return recordDate >= startDate && recordDate <= today;
        });
        ctx.clearRect(0, 0, width, height);
        if (records.length === 0) {
          ctx.fillStyle = "#999";
          ctx.font = "14px Arial";
          ctx.textAlign = "center";
          ctx.fillText("该时间段暂无数据", width / 2, height / 2);
          canvas.draw();
          return;
        }
        const dates = records.map((r) => r.date.substring(5));
        const weights = records.map((r) => r.weight);
        const bmis = records.map((r) => parseFloat(r.bmi.toFixed(1)));
        const maxWeight = Math.max(...weights);
        Math.min(...weights);
        Math.max(...bmis);
        Math.min(...bmis);
        const maxValue = maxWeight;
        const minValue = 0;
        const xStep = chartWidth / (records.length - 1 || 1);
        function getYWeight(value) {
          return chartHeight - (value - minValue) / (maxValue - minValue || 1) * chartHeight;
        }
        function getYBMI(value) {
          return chartHeight - (value - minValue) / (maxValue - minValue || 1) * chartHeight;
        }
        function drawLine(data, getY, color, width2) {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = width2;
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
        ctx.strokeStyle = "#eee";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
          const y = padding + chartHeight / 10 * i;
          ctx.beginPath();
          ctx.moveTo(padding, y);
          ctx.lineTo(width - padding, y);
          ctx.stroke();
        }
        if (this.legendState.weight) {
          drawLine(weights, getYWeight, "#FF9800", 2);
          drawDots(weights, getYWeight, "#FF9800");
        }
        if (this.legendState.bmi) {
          drawLine(bmis, getYBMI, "#4CAF50", 2);
          drawDots(bmis, getYBMI, "#4CAF50");
        }
        ctx.fillStyle = "#666";
        ctx.font = "10px Arial";
        ctx.textAlign = "right";
        for (let i = 0; i <= 10; i++) {
          const y = padding + chartHeight / 10 * i;
          const value = maxValue - (maxValue - minValue) / 10 * i;
          ctx.fillText(value.toFixed(1), padding - 5, y + 4);
        }
        ctx.fillStyle = "#666";
        ctx.font = "10px Arial";
        ctx.textAlign = "center";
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
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.userInfo
  }, $data.userInfo ? {
    b: $data.userInfo.avatarUrl,
    c: common_vendor.t($data.userInfo.nickName)
  } : {}, {
    d: $data.userInfo
  }, $data.userInfo ? {
    e: common_vendor.o(($event) => $options.loadRecords(true))
  } : {}, {
    f: !$data.userInfo
  }, !$data.userInfo ? {
    g: common_vendor.o((...args) => $options.goToLogin && $options.goToLogin(...args))
  } : $data.records.length === 0 ? {} : {
    i: common_vendor.f($data.timeOptions, (option, k0, i0) => {
      return {
        a: common_vendor.t(option.label),
        b: option.value,
        c: common_vendor.n({
          active: $data.selectedTime === option.value
        }),
        d: common_vendor.o(($event) => $options.selectTimePeriod(option.value), option.value)
      };
    }),
    j: !$data.legendState.weight ? 1 : "",
    k: common_vendor.o(($event) => $options.toggleLegend("weight")),
    l: !$data.legendState.bmi ? 1 : "",
    m: common_vendor.o(($event) => $options.toggleLegend("bmi")),
    n: common_vendor.f($data.records, (record, k0, i0) => {
      return {
        a: common_vendor.t(record.date),
        b: common_vendor.o(($event) => $options.deleteRecord(record.date), record.date),
        c: common_vendor.t(record.bmi.toFixed(1)),
        d: common_vendor.t(record.height),
        e: common_vendor.t(record.weight),
        f: common_vendor.t(record.category),
        g: record.date
      };
    })
  }, {
    h: $data.records.length === 0
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/records/records.js.map
