import Image from 'next/image';

export default function ProfileImage({ src, alt, size = 68 }) {
  return (
    <div
      className="relative overflow-hidden rounded-full border border-dracula-selection bg-dracula-bg"
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={`${size}px`}
        className="object-cover"
        priority
      />
    </div>
  );
}
