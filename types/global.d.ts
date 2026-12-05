/// <reference types="@wot-ui/x/global" />

declare global {
  function onLaunch(callback: () => void): void
  function onShow(callback: () => void): void
  function onHide(callback: () => void): void
  function onLoad(callback: (query?: Record<string, string>) => void): void
  function onUnload(callback: () => void): void
  function onAppShow(callback: () => void): void
  function onAppHide(callback: () => void): void
  function onLastPageBackPress(callback: () => void): void
  function onExit(callback: () => void): void
}

export {}
