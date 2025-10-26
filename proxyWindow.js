class ProxySandBox {
  proxyWindow;
  isRunning = false;
  constructor() {
    const fakeWindow = Object.create(null);
    this.proxyWindow = new Proxy(fakeWindow, {
      set: (target, prop, value) => {
        if (this.isRunning) {
          target[prop] = value;
        }
      },
      get: (target, prop) => {
        return prop in target ? target[prop] : window[prop];
      },
    });
  }
  active() {
    this.isRunning = true;
  }
  inactive() {
    this.isRunning = false;
  }
}

window.a = 1;
console.log('beforeMicroApp', window.a);
let proxySandBox01 = new ProxySandBox();
let proxySandBox02 = new ProxySandBox();
proxySandBox01.active();
proxySandBox02.active();
proxySandBox01.proxyWindow.a = 2;
proxySandBox02.proxyWindow.a = 3;
console.log('inMicroApp01', proxySandBox01.proxyWindow.a);
console.log('inMicroApp02', proxySandBox02.proxyWindow.a);

proxySandBox01.inactive();
proxySandBox02.inactive();
console.log('afterOutMicroApp01', proxySandBox01.proxyWindow.a);
console.log('afterOutMicroApp02', proxySandBox02.proxyWindow.a);

console.log('afterOutMicroApp', window.a);
