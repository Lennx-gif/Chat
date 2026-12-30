const MessageSkeleton = () => {
  const skeletonMessages = Array(6).fill(null);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-5">
      {skeletonMessages.map((_, idx) => {
        const isEnd = idx % 2 !== 0;
        return (
          <div
            key={idx}
            className={`flex items-end gap-3 ${isEnd ? "flex-row-reverse" : "flex-row"}`}
          >
            <div className="size-10 rounded-full bg-muted animate-pulse shrink-0" />
            <div className={`flex flex-col gap-2 ${isEnd ? "items-end" : "items-start"}`}>
              <div className="h-3.5 w-16 rounded-md bg-muted animate-pulse" />
              <div className="h-14 w-[200px] rounded-2xl bg-muted animate-pulse" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MessageSkeleton;
