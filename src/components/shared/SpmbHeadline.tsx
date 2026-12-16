import Image from "next/image";

export default function SpmbHeadline({
  before,
  after,
  src,
  position,
}: {
  before: string;
  after: string;
  src: string;
  position: string;
}) {
  return (
    <>
      {before && <>{before}{" "}</>}
      <span className="relative mx-1 inline-block h-[0.85em] w-[1.9em] -rotate-3 overflow-hidden rounded-full border-[3px] border-white align-middle shadow-lg shadow-blue-950/15">
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="140px"
          className="object-cover"
          style={{ objectPosition: position }}
        />
      </span>
      {after && <>{" "}{after}</>}
    </>
  );
}
