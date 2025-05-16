import { Editor } from '@tinymce/tinymce-react';
import { useTranslation } from 'next-i18next';
import { Editor as TinyMCEEditor } from 'tinymce';
import { useState, useEffect, useRef } from 'react';

type Props = {
  value?: string;
  language?: string;
  onUpdate?: (value: string) => void;
};

const setLanguage = (name?: string) => {
  if (name === 'tc') {
    return 'zh-TW';
  } else if (name === 'en') {
    return 'en_US';
  }
  return 'zh-CN';
};
const setLanguageUrl = (name?: string) => {
  if (name === 'tc') {
    return '/langs/zh-TW.js';
  }
  return '/langs/zh-CN.js';
};

const CustomEditor: React.FC<Props> = ({ value = '', language, onUpdate }) => {
  const { t } = useTranslation('common');
  const editorRef = useRef<TinyMCEEditor | null>(null);
  const initFullProps = {
    menubar: '',
    // menubar: 'file edit insert view format table tools help',
    placeholder: t('写点什么吧'),
    formats: {
      tindent_format: { selector: 'p', styles: { 'text-indent': '40mm' } },
    },
    /*
    toolbar:
      'undo redo | h1 h2 h3 | bold italic backcolor |  \
      align | image | numlist bullist table',
    plugins: [
      'table',
      'lists',
      'image',
      // 'mybutton'
      // plugins: 'link image table',
    ],
    */
    plugins: [
      'print',
      'preview',
      'searchreplace',
      'autolink',
      'directionality',
      'visualblocks',
      'visualchars',
      'fullscreen',
      'image',
      'link',
      'media',
      'template',
      'code',
      'codesample',
      'table',
      'charmap',
      'hr',
      'pagebreak',
      'nonbreaking',
      'anchor',
      'insertdatetime',
      'advlist',
      'lists',
      'wordcount',
      'imagetools',
      'textpattern',
      'help',
      'emoticons',
      'autosave',
      'bdmap',
      'indent2em',
      'autoresize',
      'axupimgs',
    ],
    toolbar:
      'undo redo bold italic underline strikethrough link anchor |  forecolor backcolor | alignleft aligncenter alignright alignjustify outdent indent bullist numlist | table image media charmap blockquote | \
    styleselect formatselect fontselect fontsizeselect  | subscript superscript removeformat | \
    emoticons hr pagebreak insertdatetime print preview | fullscreen | bdmap indent2em lineheight axupimgs code restoredraft | cut copy paste pastetext',
    fontsize_formats: '8pt 10pt 12pt 14pt 18pt 24pt',
    contextmenu: 'copy  wordcount',
    browser_spellcheck: true,
    language: 'zh_CN',
    paste_data_images: false,
    force_p_newlines: false,
    branding: false,
    forced_root_block: '',
    height: '800px',
  };
  const [text, setText] = useState<string>(value);
  const [init, setInit] = useState(initFullProps);
  const handleUpdate = (value: string) => {
    setText(value);
    onUpdate?.(value);
  };

  useEffect(() => {
    setInit({
      ...init,
      language: setLanguage(language),
    });
  }, [language]);
  return (
    <>
      <Editor
        onInit={(evt, editor) => (editorRef.current = editor)}
        id="Editor"
        // tinymceScriptSrc={`https://cdn.tiny.cloud/1/${process.env.NEXT_PUBLIC_TINY_MCE_API_KEY}/tinymce/6/tinymce.min.js`}
        // value={contenido}
        value={text}
        apiKey="wmatef5qjk1yv2lldtnlrja5hef4pvd7rf0xxd5mk2fchy8g"
        init={{
          ...init,
        }}
        onEditorChange={handleUpdate}
      />
    </>
  );
};

export default CustomEditor;
