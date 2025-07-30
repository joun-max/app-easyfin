export default function DropIndicator({ isOver }) {
  return (
    <div
      style={{
        height: '4px',
        width: '100%',
        margin: '4px 0',
        borderRadius: '4px',
        transition: 'all 0.2s',
        backgroundColor: isOver ? 'rgb(34 197 94)' : 'transparent'
      }}
    />
  );
}
