qiankun 的 js 隔离机制

为什么需要有 js 隔离机制：
主应用和子应用，子应用和子应用之间，相同的全局变量（即 window），可能会发生冲突

js 隔离方式（三种）：

- 1.支持单活微应用：SnapshotSandBox （快照沙箱）
  原理：把主应用的 window 对象做浅拷贝，将 window 的键值对存成一个 Hash Map。之后无论微应用对 window 做任何改动，当要在恢复环境时，把这个 Hash Map 又应用到 window 上就可以了。

  如何做：记录 window 对象，每次 unmount 都要和微应用的环境进行 Diff

  优势：兼容性更好
  劣势 1: 遍历 window 对象上的所有属性，性能差
  劣势 2:同一时间只能激活一个微应用

- 2.支持单活微应用：LegacySandBox（支持单微应用的代理沙箱）
  原理：通过监听对 window 的修改来直接记录 Diff 内容

  如何做：在微应用修改 window.xxx 时直接记录 Diff，将其用于环境恢复

  优势：不需要遍历 window 上的所有属性，性能良好
  劣势 1：同一时间只能激活一个微应用
  劣势 2:兼容性差

以上两种：一个页面中只能同时展示一个微应用，而且无论是 set 还是 get 依然是直接操作 window 对象。

- 3.支持同时激活多个微应用：ProxySandBox（支持多微应用的代理沙箱）
  如何做：为每个微应用分配一个 fakeWindow，当微应用操作 window 时，其实是在 fakeWindow 上操作

  优势 1：不需要遍历 window 上的所有属性，性能良好
  优势 2: 避免真实的 window 被污染，同一时间可以激活多个微应用
  劣势：兼容性差， ES6 的 Proxy 特性，无法在 IE 等旧版浏览器中运行
