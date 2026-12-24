/* new page that will slide up after each interactive desk item clicked */

const isVideo = (src) => /\.(mp4|webm|mov)$/i.test(src || '');

function Media({ src, alt = '', className = '' }) {
    if (isVideo(src)) {
        return (
            <video
                src={src}
                autoPlay
                loop
                muted
                playsInline
                className={className}
            />
        );
    }

    return <img src={src} alt={alt} className={className} />;
}

function RichBullet({ bullet }) {
    if (typeof bullet === 'string') return bullet;

    const { text, bold, underline } = bullet;
    const boldStart = bold ? text.indexOf(bold) : -1;
    const underlineText = underline === true ? bold : underline;
    const underlineStart = underlineText ? text.indexOf(underlineText) : -1;
    const underlineEnd = underlineStart === -1 ? -1 : underlineStart + underlineText.length;

    if (boldStart === -1 && underlineStart === -1) return text;

    const boundaries = new Set([0, text.length]);
    if (boldStart !== -1) {
        boundaries.add(boldStart);
        boundaries.add(boldStart + bold.length);
    }
    if (underlineStart !== -1) {
        boundaries.add(underlineStart);
        boundaries.add(underlineEnd);
    }

    const offsets = [...boundaries].sort((a, b) => a - b);

    return (
        offsets.slice(0, -1).map((start, index) => {
            const end = offsets[index + 1];
            const segment = text.slice(start, end);
            const isBold = boldStart !== -1 && start >= boldStart && end <= boldStart + bold.length;
            const isUnderline = underlineStart !== -1 && start >= underlineStart && end <= underlineEnd;
            const content = isBold ? <strong className="font-bold">{segment}</strong> : segment;

            return isUnderline ? (
                <span key={start} className="drawn-underline">
                    {content}
                </span>
            ) : <span key={start}>{content}</span>;
        })
    );
}

function Gallery({ gallery, layout, captionFont = 'title' }) {
    if (!gallery?.length) return null;

    if (layout === 'photo-stickers') {
        return (
            <div className="relative mx-auto mt-8 aspect-[4/3] w-full max-w-3xl">
                <div className="absolute left-[22%] top-[5%] z-10 h-[90%] w-[56%] rotate-[-3deg] bg-white p-3 shadow-xl sm:p-4">
                    <Media
                        src={gallery[0].src}
                        alt={gallery[0].alt || ''}
                        className="h-full w-full object-cover"
                    />
                </div>
                {gallery.slice(1).map((media, index) => (
                    <div
                        key={`${media.src}-${index}`}
                        className={`absolute z-20 h-[52%] w-[48%] drop-shadow-xl transition-transform hover:scale-110 ${
                            index === 0
                                ? 'left-0 top-0 -rotate-6'
                                : 'bottom-0 right-0 rotate-6'
                        }`}
                    >
                        <Media
                            src={media.src}
                            alt={media.alt || ''}
                            className="h-full w-full object-contain"
                        />
                    </div>
                ))}
            </div>
        );
    }

    const layoutClass = layout === 'row'
        ? 'grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6'
        : layout === 'grid-3'
            ? 'grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5' //
            : layout === 'polaroid'
                ? 'flex flex-wrap items-center justify-center'
                : 'flex flex-wrap sm:flex-nowrap items-center';
    const mediaClass = layout === 'grid-3'
        ? 'aspect-[3/4]' //
        : layout === 'row'
            ? 'aspect-video'
            : layout === 'polaroid'
                ? 'aspect-[4/5]'
                : 'h-28 md:h-36';

    return (
        <div className={`mx-auto mt-6 w-full ${layout === 'row' ? 'max-w-full' : 'max-w-3xl'} ${layoutClass}`}>
            {gallery.map((media, index) => ( /* return one wrapper per book image */
                <div
                    key={`${media.src}-${index}`}
                    className={layout === 'polaroid'
                        ? `relative z-0 ${index > 0 ? '-ml-8 sm:-ml-12' : ''} w-48 shrink-0 bg-white p-3 pb-8 shadow-lg transition-transform hover:z-20 hover:scale-105 sm:w-56 md:w-64 ${media.rotate || ''}`
                        : ''}
                >
                    {/* mx-auto: center in grid column
                        max-w-[14rem]: max out each book cover width image */}
                    <div
                        className={`mx-auto w-full ${layout === 'row' || layout === 'polaroid' ? '' : 'max-w-[19rem]'} overflow-hidden sketch-icon-frame bg-transparent ${mediaClass}`}
                    >
                        {/* render image/video */}
                        <Media
                            src={media.src}
                            alt={media.alt || ''}
                            className={`w-full h-full ${layout === 'row' || layout === 'polaroid' ? 'object-contain' : 'object-cover'}`}
                        />
                    </div>

                    {/* caption rating */}
                    {media.caption && (
                        <p className={`${captionFont === 'title' && layout !== 'row' ? 'font-title' : ''} mt-2 text-2xl md:text-3xl ${layout === 'row' ? 'text-left' : 'text-center'}`}>
                            {media.caption} {/* caption content */}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}

export function SketchPage({ pageData, onClose }) {
    if (!pageData) return null;

    return (
        <div className="sketch-page-overlay">
            <div className="sketch-page-content">
                <div className="sketch-page-close-row">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="return to desk"
                        className="sketch-btn boil-item w-12 h-12 md:w-14 md:h-14 flex items-center justify-center cursor-pointer text-6xl"
                    >
                        X
                    </button>
                </div>

                <main className="sketch-page-body">
                <header className="mb-12 border-b-2 border-dashed border-stone-400 pb-6">
                    <h1 className="break-words text-4xl leading-tight sm:text-5xl md:text-6xl lg:text-7xl tracking-tight">
                        {pageData.title}
                    </h1>
                    {pageData.subtitle && (
                        <p className="mt-4 text-2xl leading-relaxed md:text-3xl text-stone-600">
                            <RichBullet bullet={pageData.subtitle} />
                        </p>
                    )}
                </header>

                {pageData.image && (
                    <div
                        className="mx-auto mb-12 flex h-[min(70vh,40rem)] w-full max-w-3xl items-center justify-center overflow-hidden sketch-icon-frame"
                        style={{ marginTop: pageData.imageMarginTop || undefined }}
                    >
                        <Media
                            src={pageData.image}
                            alt={pageData.title}
                            style={{
                                width: pageData.imageWidth || undefined,
                                maxWidth: '100%',
                            }}
                            className="h-auto object-contain"
                        />
                    </div>
                )}

                <div className="flex flex-col space-y-20">
                    {(pageData.items || []).map((item, index) => (
                        <article
                            key={`${item.name || 'item'}-${index}`}
                            className={`flex w-full flex-col gap-0.5 ${
                                item.image
                                    ? 'mx-auto max-w-xl items-start text-left'
                                    : 'items-center text-center'
                            }`}
                        >
                            {item.image && (
                                <div className="mb-3 aspect-video w-full overflow-hidden rounded-xl sketch-icon-frame">
                                    {item.link ? (
                                        <a
                                            href={item.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            title={`Open ${item.name}`}
                                            className="block h-full w-full cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
                                        >
                                            <Media
                                                src={item.image}
                                                alt={item.name || ''}
                                                className="w-full h-full object-cover"
                                            />
                                        </a>
                                    ) : (
                                        <Media
                                            src={item.image}
                                            alt={item.name || ''}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>
                            )}

                            {(item.name || item.tag) && (
                                <>
                                    {item.name && (
                                        <h2 className={`${item.galleryLayout === 'row' ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl'} font-bold text-stone-900`}>
                                            {item.name}
                                        </h2>
                                    )}
                                    {item.tag && (
                                        <p className="text-lg md:text-xl tracking-wide text-stone-500">
                                            {item.tag}
                                        </p>
                                    )}
                                </>
                            )}

                            {item.description && (
                                <p className="mt-1 max-w-3xl text-xl md:text-3xl leading-relaxed text-stone-700">
                                    {item.description}
                                </p>
                            )}

                            {item.bullets && (
                                <ul className="mt-2 list-disc space-y-3 pl-6 text-left text-xl md:text-2xl leading-relaxed text-stone-700">
                                    {item.bullets.map((bullet, bulletIndex) => (
                                        <li key={`${typeof bullet === 'string' ? bullet : bullet.text}-${bulletIndex}`}>
                                            <RichBullet bullet={bullet} />
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <Gallery
                                gallery={item.gallery}
                                layout={item.galleryLayout}
                                captionFont={item.captionFont}
                            />
                        </article>
                    ))}
                </div>

                <Gallery gallery={pageData.gallery} layout={pageData.galleryLayout} />
                </main>
            </div>
        </div>
    );
}
