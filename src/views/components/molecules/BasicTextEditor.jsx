'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { EditorState, ContentState, convertToRaw } from 'draft-js';

import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css';

const Editor = dynamic(() => import('react-draft-wysiwyg').then((mod) => mod.Editor), {
  ssr: false
});

export default function BasicTextEditor({ value, onChange }) {
  const [editorState, setEditorState] = useState(EditorState.createEmpty());
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    if (value && typeof value === 'string' && !initialized) {
      import('html-to-draftjs').then((module) => {
        const htmlToDraft = module.default;

        const blocksFromHtml = htmlToDraft(value);
        const { contentBlocks, entityMap } = blocksFromHtml;

        const contentState = ContentState.createFromBlockArray(contentBlocks, entityMap);

        setEditorState(EditorState.createWithContent(contentState));
        setInitialized(true);
      });
    }
  }, [value, initialized]);

  const handleChange = (state) => {
    setEditorState(state);
    onChange && onChange(state);
  };

  return (
    <div className="border rounded-md p-2 bg-white">
      <Editor
        editorState={editorState}
        onEditorStateChange={handleChange}
        toolbar={{
          options: ['inline', 'list', 'link', 'history'],
          inline: {
            options: ['bold', 'italic', 'underline']
          },
          list: {
            options: ['unordered', 'ordered']
          },
          link: {
            options: ['link']
          }
        }}
        editorStyle={{
          minHeight: '250px',
          maxHeight: '350px',
          overflowY: 'auto',
          padding: '10px'
        }}
      />
    </div>
  );
}
