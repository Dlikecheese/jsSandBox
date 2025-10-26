class SnapShotSandBox {
  // 保存window的快照
  windowSnapshot = {};
  modifyPropsMap = {};

  active() {
    console.log('SnapShotSandBox active');
    // 保存window上所有属性的状态
    for (const prop in window) {
      this.windowSnapshot[prop] = window[prop];
    }
    // 恢复上一次激活时在window上修改的属性
    Object.keys(this.modifyPropsMap).forEach((key) => {
      window[key] = this.modifyPropsMap[key];
    });
  }
  inactive() {
    console.log('SnapShotSandBox inactive');
    // 记录当前在window上修改的属性
    for (const prop in window) {
      if (window[prop] !== this.windowSnapshot[prop]) {
        this.modifyPropsMap[prop] = window[prop];
        // 恢复到初始状态
        window[prop] = this.windowSnapshot[prop];
      }
    }
  }
}

// 测试
window.a = 1;
console.log('beforeMicro', window.a);
let snapShotSandBox = new SnapShotSandBox();
snapShotSandBox.active();
window.a = 2;
console.log('inMicroApp', window.a);
snapShotSandBox.inactive();
console.log('afterOutMicro', window.a);
