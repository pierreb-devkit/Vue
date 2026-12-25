import { describe, it, expect, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const videojs = vi.hoisted(() => vi.fn(() => ({ on: vi.fn(), dispose: vi.fn() })));
vi.mock('video.js', () => ({ default: videojs }));
vi.mock('video.js/dist/video-js.css', () => ({}));

import VideoPlayer from '../components/utils/home.videoplayer.component.vue';

describe('home.videoplayer.component', () => {
  const props = { src: '/videos/demo.mp4', poster: '/videos/demo.webp', aspectRatio: '4:3' };

  beforeEach(() => videojs.mockClear());

  it('keeps the place of the video while the player loads', () => {
    const wrapper = mount(VideoPlayer, { props });
    const video = wrapper.find('video');
    expect(videojs).not.toHaveBeenCalled();
    expect(video.attributes('poster')).toBe('/videos/demo.webp');
    expect(video.element.style.getPropertyValue('--ratio')).toBe('4 / 3');
    wrapper.unmount();
  });

  it('starts the player once loaded, and removes it with the component', async () => {
    const wrapper = mount(VideoPlayer, { props });
    await vi.waitFor(() => expect(videojs).toHaveBeenCalledTimes(1));
    expect(videojs.mock.calls[0][1]).toMatchObject({ aspectRatio: '4:3', sources: [{ src: '/videos/demo.mp4', type: 'video/mp4' }] });
    const player = videojs.mock.results[0].value;
    wrapper.unmount();
    expect(player.dispose).toHaveBeenCalledTimes(1);
  });

  it('starts nothing when the page is left before the player is loaded', async () => {
    mount(VideoPlayer, { props }).unmount();
    await flushPromises();
    await new Promise((resolve) => { setTimeout(resolve, 20); });
    expect(videojs).not.toHaveBeenCalled();
  });

  it('keeps the poster and breaks nothing when the player cannot be loaded', async () => {
    vi.resetModules();
    vi.doMock('video.js', () => { throw new Error('file gone'); });
    const { default: Player } = await import('../components/utils/home.videoplayer.component.vue');
    const errorHandler = vi.fn();
    const wrapper = mount(Player, { props, global: { config: { errorHandler } } });
    await expect(wrapper.vm.initPlayer()).resolves.toBeUndefined();
    expect(errorHandler).not.toHaveBeenCalled();
    expect(wrapper.find('video').attributes('poster')).toBe('/videos/demo.webp');
    vi.doUnmock('video.js');
  });
});
