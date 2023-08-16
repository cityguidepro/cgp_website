import { Editor } from '@tinymce/tinymce-react';
import { useState, useEffect } from 'react';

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
  const initFullProps = {
    menubar: 'edit view format tools table help',
    formats: {
      h1: { block: 'h1', classes: 'heading' },
      // tindent_format: { selector: 'p', styles: { 'text-indent': '40mm' } },
    },
    toolbar:
      'undo redo | sizeselect | fontselect |  fontsizeselect| bold italic backcolor |  \
    alignleft aligncenter alignright alignjustify tindent_bttn | tfecha_bttn | \
    bullist numlist | checklist',
    fontsize_formats: '8pt 10pt 12pt 14pt 18pt 24pt',
    contextmenu: 'copy  wordcount',
    browser_spellcheck: true,
    language: setLanguage(language),
    language_url: setLanguageUrl(language),
    paste_data_images: false,
    force_p_newlines: false,
    branding: false,
    forced_root_block: '',
    height: '800px',
    placeholder: '编辑文章……',
  };
  const [text, setText] = useState<string>(value);
  const [init, setInit] = useState(initFullProps);
  const handleUpdate = (value: string) => {
    setText(value);
    onUpdate?.(value);
  };

  useEffect(() => {
    // setInit({
    //   ...init,
    //   language: setLanguage(language),
    // });
  }, [language]);
  return (
    <>
      <Editor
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
