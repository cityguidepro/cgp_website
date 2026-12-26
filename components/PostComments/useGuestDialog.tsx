import { CgpInput, CgpTextarea } from '@/shared/cgp/controls';
import Dialog from '@/components/Dialog';
import { useEffect, useRef, useState } from 'react';
import { guest } from '@/utils/guest';
import styles from './index.module.scss';

type Question = {
  title: string;
  label: string;
  accept: string;
  initial?: string;
  numeric?: boolean;
};

export function useGuestDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const resolve = useRef<((value: string | null) => void) | null>(null);
  const [question, setQuestion] = useState<Question>();
  useEffect(() => {
    if (question) dialog.current?.showModal();
  }, [question]);
  useEffect(
    () => () => {
      resolve.current?.(null);
    },
    [],
  );
  function ask(next: Question) {
    return new Promise<string | null>((done) => {
      if (resolve.current) return done(null);
      resolve.current = done;
      setQuestion(next);
    });
  }
  async function challenge() {
    const { question, quiz } = await guest('challenge');
    const answer = await ask({
      title: '人机验证',
      label: question,
      numeric: true,
      accept: '验证并提交',
    });
    if (!answer) throw Error('已取消验证，内容尚未提交。');
    return { quiz, answer };
  }
  const accepted = useRef<string | null>(null);
  const modal = (
    <Dialog
      ref={dialog}
      className={styles.manage}
      aria-label={question?.title}
      onClose={() => {
        const done = resolve.current;
        resolve.current = null;
        setQuestion(undefined);
        const value = accepted.current;
        accepted.current = null;
        done?.(value);
      }}
    >
      {question && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(
              new FormData(event.currentTarget).get('answer') ?? 'ok',
            ).trim();
            if (!value) return;
            accepted.current = value;
            dialog.current?.close();
          }}
        >
          <h2>{question.title}</h2>
          <label>
            {question.label}
            {question.numeric ? (
              <CgpInput
                autoFocus
                name="answer"
                inputMode="numeric"
                pattern="[0-9]+"
                maxLength={3}
                required
                autoComplete="off"
                placeholder="输入计算结果"
              />
            ) : question.initial !== undefined ? (
              <CgpTextarea
                autoFocus
                name="answer"
                maxLength={2000}
                rows={4}
                required
                defaultValue={question.initial}
              />
            ) : null}
          </label>
          <div>
            <button type="button" onClick={() => dialog.current?.close()}>
              取消
            </button>
            <button type="submit">{question.accept}</button>
          </div>
        </form>
      )}
    </Dialog>
  );
  return { ask, challenge, modal };
}
