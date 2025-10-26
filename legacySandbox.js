class LegacySandBox {
  currentUpdatePropsValueMap = new Map();
  modifiedPropsOriginalValueMapInSandbox = new Map();
  addedPropsMapInSandbox = new Map();

  constructor() {
    const fakeWindow = Object.create(null);
    this.proxyWindow = new Proxy(fakeWindow, {
      set: (target, prop, value) => {
        const originalValue = window[prop];
        if (!window.hasOwnProperty(prop)) {
          // 记录新增的属性
          this.addedPropsMapInSandbox.set(prop, value);
        } else {
          // 记录被修改的属性的原始值
          if (!this.modifiedPropsOriginalValueMapInSandbox.has(prop)) {
            this.modifiedPropsOriginalValueMapInSandbox.set(
              prop,
              originalValue
            );
          }
        }

        this.currentUpdatePropsValueMap.set(prop, value);
        window[prop] = value;
      },
      get: (target, prop) => {
        return window[prop];
      },
    });
  }

  setWindowProp(key, value, isToDelete) {
    if (value === undefined && isToDelete) {
      delete window[key];
    } else {
      window[key] = value;
    }
  }

  active() {
    // 恢复上一次微应用处于激活状态时，对window做的修改
    this.currentUpdatePropsValueMap.forEach((value, prop) => {
      this.setWindowProp(prop, value);
    });
  }

  inactive() {
    // 还原window上的属性
    // 有修改或删除window的属性
    this.modifiedPropsOriginalValueMapInSandbox.forEach((value, prop) => {
      this.setWindowProp(prop, value);
    });

    // 删除在微应用运行期间新增的属性
    this.addedPropsMapInSandbox.forEach((_, prop) => {
      this.setWindowProp(prop, undefined, true);
    });
  }
}

// 在浏览器控制台中测试代码
window.a = 1;
console.log('beforeMicro', window.a);
let legacySandBox = new LegacySandBox();
legacySandBox.active();
legacySandBox.proxyWindow.a = 2;
console.log('inMicroApp', window.a);
legacySandBox.inactive();
console.log('afterOutMicro', window.a);
