import { Node, mergeAttributes } from '@tiptap/core';

export interface VideoOptions {
  HTMLAttributes: Record<string, unknown>;
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      setVideo: (options: { src: string }) => ReturnType;
    };
  }
}

export const Video = Node.create<VideoOptions>({
  name: 'video',

  addOptions() {
    return {
      HTMLAttributes: {},
    };
  },

  group: 'block',

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: (element) => {
          const el = element as HTMLElement;
          return el.getAttribute('data-src') || el.querySelector('iframe')?.getAttribute('src') || null;
        },
      },
    };
  },

  parseHTML() {
    return [
      { tag: 'figure.embed-video' },
      { tag: 'div[data-video-embed]' },
      {
        tag: 'iframe[src*="youtube"], iframe[src*="vimeo"]',
        getAttrs: (dom) => {
          const src = (dom as HTMLIFrameElement).getAttribute('src');
          return src ? { src } : false;
        },
      },
    ];
  },

  renderHTML({ node }) {
    const src = node.attrs.src;
    if (!src) return ['figure', { class: 'embed-video' }, ['div', { class: 'embed-video-placeholder' }, '影片']];
    return [
      'figure',
      mergeAttributes({ class: 'embed-video' }, this.options.HTMLAttributes),
      [
        'iframe',
        {
          src,
          title: '影片',
          frameborder: '0',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
          allowfullscreen: 'true',
          class: 'w-full aspect-video rounded-lg embed-video-iframe',
        },
      ],
    ];
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { src: options.src },
          }),
    };
  },
});
