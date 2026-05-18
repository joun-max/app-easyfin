export default function DropIndicator({ isOver }) {
  return (
    <div
      style={{
        height: '3px',
        width: '100%',
        margin: '3px 0',
        borderRadius: '4px',
        transition: 'all 0.1s',
        backgroundColor: isOver ? 'rgb(0,107,110)' : 'transparent'
      }}
    />
  );
}
