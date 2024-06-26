import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import classnames from 'classnames';
import { useRouter } from 'next/router';
import { md5 } from 'hash-wasm';
import styles from './index.module.scss';
import ButtonSendCode from '@/components/ButtonSendCode';
import Select from '@/components/Select';
import Button from '@/components/Button';
import { useTranslation } from 'next-i18next';
import { user } from '@api';
import { saveLoginToken } from '@util';

type Props = {
  children?: React.ReactNode;
  expand?: boolean;
  next?: string;
};

type TCategory = 'login' | 'register';
type TTab = '#login' | '#register';
type TLoginMode = 'sms-code' | 'account';

const countryCodeList: { text: string; value: API.TCountryCode }[] = [
  { text: 'Canada(+1)', value: '+1' },
  { text: 'China(+86)', value: '+86' },
];

const CardLogin: React.FC<Props> = ({ children, expand, next }) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [tab, setTab] = useState<TTab>('#login');
  const [loginMode, setLoginMode] = useState<TLoginMode>('sms-code');
  const [countButtonDisabled, setCountButtonDisabled] = useState<boolean>(true);
  const [login, setLogin] = useState({
    country_code: '+1',
    mobile: '',
    sms_code: '',
    nickname: '',
    password: '',
  } as API.SendCodeReq & API.SmsLoginReq & API.LoginReq);
  const [register, setRegister] = useState({
    nickname: '',
    email: '',
    mobile: '',
    password: '',
    country_code: '+1',
    sms_code: '',
  } as API.RegisterReq);
  const customClassName = classnames(styles.card, expand ? styles.expand : '');
  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(22, 'handleSubmit');
    const redirectUri = next ? decodeURIComponent(next) : '/dashboard';
    if (tab === '#login') {
      // if (loginMode === 'sms-code') {
      //   user
      //     .smsLogin({
      //       mobile: login.mobile,
      //       sms_code: login.sms_code,
      //     })
      //     .then((res) => {
      //       const { code, data } = res;
      //       console.log('data: ', data);
      //       if (code === 0) {
      //         saveLoginToken(data);
      //         router.replace(redirectUri);
      //       } else {
      //         alert('Login failed. Please try again!');
      //       }
      //     });
      // } else if (loginMode === 'account') {
        const encryptedPwd = await md5(login.password);
        user
          .login({
            nickname: login.nickname,
            password: encryptedPwd,
          })
          .then((res) => {
            const { code, msg, data } = res;
            console.log('data: ', data);
            if (code === 0) {
              saveLoginToken(data);
              router.replace(redirectUri);
            } else {
              alert(msg);
            }
          });
      // }
    } else if (tab === '#register') {
      console.log('register: ', register);
      const encryptedPwd = await md5(register.password);
      user
        .register({
          ...register,
          password: encryptedPwd,
        })
        .then((res) => {
          const { code, msg, data } = res;
          console.log('data: ', data);
          if (code === 0) {
            alert('Register successfully, go to login');
            setTab('#login');
            location.hash = '#login';
          } else {
            alert(msg);
          }
        });
    }
  };

  const switchTab = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
    name: TTab,
  ) => {
    e.preventDefault();
    setTab(name);
    location.hash = name;
  };
  const handleSelectChange = (category: TCategory, value: API.TCountryCode) => {
    if (category === 'login') {
      setLogin({
        ...login,
        country_code: value,
      });
    } else if (category === 'register') {
      setRegister({
        ...register,
        country_code: value,
      });
    }
  };
  const handleInputChange = (
    e: React.FormEvent<HTMLInputElement>,
    category: TCategory,
    key:
      | keyof API.SendCodeReq
      | keyof API.SmsLoginReq
      | keyof API.LoginReq
      | keyof API.RegisterReq,
  ) => {
    const { value } = e.currentTarget;
    setCountButtonDisabled(value === '' ? true : false);
    if (category === 'login') {
      setLogin({
        ...login,
        [key]: value,
      });
    } else if (category === 'register') {
      setRegister({
        ...register,
        [key]: value,
      });
    }
  };
  const handleMobileChange = (e: React.FormEvent<HTMLInputElement>) => {
    const { value } = e.currentTarget;
    setLogin({
      ...login,
      mobile: value,
    });
  };
  const handleCodeSend = (category: TCategory) => {
    const isLoginTab = tab === '#login';
    if (isLoginTab && !login.mobile) {
      return;
    }
    if (!isLoginTab && !register.mobile) {
      return;
    }
    user
      .sendCode({
        mobile: isLoginTab ? login.mobile : register.mobile,
        category,
        country_code: isLoginTab ? login.country_code : register.country_code,
      })
      .then((res) => {
        const { code, data } = res;
        console.log('data: ', data);
        if (code === 0) {
          // setSeconds(60);
        }
      });
  };
  useEffect(() => {
    const hash = (router.asPath as string).split('#')[1] as TCategory;
    if (hash) {
      setTab(`#${hash}`);
    }
  }, []);
  return (
    <div className={customClassName}>
      <div className={styles.form}>
        <nav className={styles.nav}>
          <a
            href="#login"
            className={tab === '#login' ? styles.active : ''}
            onClick={(e) => switchTab(e, '#login')}
          >
            {t('登录')}
          </a>
          <a
            href="#register"
            className={tab === '#register' ? styles.active : ''}
            onClick={(e) => switchTab(e, '#register')}
          >
            {t('注册')}
          </a>
        </nav>

        <header className={styles.header}>
          {tab === '#login' && (
            <>
              <h1>{t('登录')}</h1>
              <p>
                {t('还没有账号?')}{' '}
                <a href="#register" onClick={(e) => switchTab(e, '#register')}>
                  {t('注册')}
                </a>
              </p>
            </>
          )}
          {tab === '#register' && (
            <>
              <h1>{t('注册')}</h1>
              <p>
                {t('已有账号')}{' '}
                <a href="#login" onClick={(e) => switchTab(e, '#login')}>
                  {t('登录')}
                </a>
              </p>
            </>
          )}
        </header>

        <form onSubmit={handleSubmit}>
          <p className={styles.agreement}>
            {t('登录表示同意')}{' '}
            <a href="/terms" target="_blank">
              {t('使用协议')}
            </a>{' '}
            /{' '}
            <a href="/terms/privacy" target="_blank">
              {t('隐私协议')}
            </a>
          </p>
          <section className={styles.formFields}>
            {/*{tab === '#login' && loginMode === 'sms-code' && (*/}
            {/*  <>*/}
            {/*    <div className={styles.phoneInput}>*/}
            {/*      <Select*/}
            {/*        options={countryCodeList}*/}
            {/*        value={login.country_code}*/}
            {/*        onChange={(value) =>*/}
            {/*          handleSelectChange('login', value as API.TCountryCode)*/}
            {/*        }*/}
            {/*      />*/}
            {/*      <input*/}
            {/*        type="tel"*/}
            {/*        defaultValue={login.mobile}*/}
            {/*        onChange={(e) => handleInputChange(e, 'login', 'mobile')}*/}
            {/*        placeholder={t('请输入手机号码')}*/}
            {/*        required*/}
            {/*      />*/}
            {/*    </div>*/}
            {/*    <div className={styles.pwdInput}>*/}
            {/*      <input*/}
            {/*        type="number"*/}
            {/*        placeholder={t('输入验证码')}*/}
            {/*        defaultValue={login.sms_code}*/}
            {/*        onChange={(e) => handleInputChange(e, 'login', 'sms_code')}*/}
            {/*        required*/}
            {/*      />*/}
            {/*      <ButtonSendCode*/}
            {/*        disabled={countButtonDisabled}*/}
            {/*        onClick={() => handleCodeSend('login')}*/}
            {/*      >*/}
            {/*        {t('获取验证码')}*/}
            {/*      </ButtonSendCode>*/}
            {/*    </div>*/}
            {/*  </>*/}
            {/*)}*/}
            {
              // tab === '#login' && loginMode === 'account'
              // &&
              (
              <>
                <div className={styles.accountInput}>
                  <input
                    type="text"
                    placeholder={t('用户名 / 手机号 / 邮箱')}
                    defaultValue={login.nickname}
                    onChange={(e) => handleInputChange(e, 'login', 'nickname')}
                    required
                  />
                </div>
                <div className={styles.pwdInput}>
                  <input
                    type="password"
                    placeholder={t('密码')}
                    defaultValue={login.password}
                    onChange={(e) => handleInputChange(e, 'login', 'password')}
                    required
                  />
                </div>
              </>
            )}
            {tab === '#register' && (
              <ul className={styles.register}>
                <li>
                  <label htmlFor="nick">{t('用户昵称')}</label>
                  <input
                    type="text"
                    placeholder={t('用户昵称')}
                    id="nick"
                    required
                    onChange={(e) =>
                      handleInputChange(e, 'register', 'nickname')
                    }
                    defaultValue={register.nickname}
                  />
                </li>
                <li>
                  <label htmlFor="account">{t('电子邮箱')}</label>
                  <input
                    type="email"
                    placeholder={t('电子邮箱')}
                    id="account"
                    required
                    onChange={(e) => handleInputChange(e, 'register', 'email')}
                    defaultValue={register.email}
                  />
                </li>
                <li>
                  <label htmlFor="account">{t('手机号码')}</label>
                  <div className={styles.phoneInput}>
                    <Select
                      options={countryCodeList}
                      value={register.country_code}
                      onChange={(value) =>
                        handleSelectChange(
                          'register',
                          value as API.TCountryCode,
                        )
                      }
                    />
                    <input
                      type="tel"
                      placeholder={t('手机号码')}
                      defaultValue={register.mobile}
                      onChange={(e) =>
                        handleInputChange(e, 'register', 'mobile')
                      }
                      required
                    />
                  </div>
                  {/* <div className={styles.pwdInput}>
                    <input
                      type="number"
                      placeholder={t('验证码')}
                      onChange={(e) =>
                        handleInputChange(e, 'register', 'sms_code')
                      }
                      defaultValue={register.sms_code}
                      required
                    />
                    <ButtonSendCode
                      disabled={countButtonDisabled}
                      onClick={() => handleCodeSend('register')}
                    >
                      {t('获取验证码')}
                    </ButtonSendCode>
                  </div> */}
                </li>
                <li>
                  <label htmlFor="password">{t('密码')}</label>
                  <input type="hidden" />
                  <input
                    type="password"
                    placeholder={t('密码')}
                    id="password"
                    required
                    autoComplete="new-password"
                    onChange={(e) =>
                      handleInputChange(e, 'register', 'password')
                    }
                    defaultValue={register.password}
                  />
                </li>
              </ul>
            )}
            <div className={styles.actions}>
              {tab === '#login' ? (
                <>
                  <button type="submit" className={styles.actionLogin}>
                    {t('登录')}
                  </button>
                  <p className={classnames([styles.help, 'flex'])}>
                    {t('忘记密码？')}
                    <Link href="/auth/password">{t('点击找回')}</Link>
                    {/*{loginMode === 'sms-code' ? (*/}
                    {/*  <>*/}
                    {/*    <button*/}
                    {/*      className="ml-auto text-blue-600"*/}
                    {/*      type="button"*/}
                    {/*      onClick={() => setLoginMode('account')}*/}
                    {/*    >*/}
                    {/*      {t('帐号密码登录')}*/}
                    {/*    </button>*/}
                    {/*  </>*/}
                    {/*) : (*/}
                    {/*  <button*/}
                    {/*    className="ml-auto text-blue-600"*/}
                    {/*    type="button"*/}
                    {/*    onClick={() => setLoginMode('sms-code')}*/}
                    {/*  >*/}
                    {/*    {t('验证码登录')}*/}
                    {/*  </button>*/}
                    {/*)}*/}
                  </p>
                </>
              ) : (
                <button type="submit" className={styles.actionLogin}>
                  {t('注册')}
                </button>
              )}
            </div>
          </section>
        </form>
      </div>

      <div className={styles.other}>
        <p className={styles.or}>or</p>
        <Button type="button" bg="#1877F2" color="#fff" border="#1877F2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <mask
              id="mask0_2400_19726"
              style={{ maskType: 'alpha' }}
              maskUnits="userSpaceOnUse"
              x="1"
              y="1"
              width="14"
              height="14"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M1.33458 1.33417H14.6679V14.6683H1.33458V1.33417Z"
                fill="white"
              />
            </mask>
            <g mask="url(#mask0_2400_19726)">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M14.6667 8.04072C14.6667 4.33632 11.6819 1.33331 8 1.33331C4.3181 1.33331 1.33333 4.33632 1.33333 8.04072C1.33333 11.3886 3.77124 14.1635 6.95833 14.6666V9.97958H5.26562V8.04072H6.95833V6.563C6.95833 4.88195 7.95362 3.95339 9.47643 3.95339C10.2058 3.95339 10.9687 4.0844 10.9687 4.0844V5.73505H10.1281C9.29993 5.73505 9.04167 6.25208 9.04167 6.78252V8.04072H10.8906L10.5951 9.97958H9.04167V14.6666C12.2288 14.1635 14.6667 11.3886 14.6667 8.04072Z"
                fill="white"
              />
            </g>
          </svg>
          {t('使用 Facebook 登录')}
        </Button>
        <Button type="button" color="--color-gray800">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M15.04 8.16669C15.04 7.64669 14.9933 7.14669 14.9067 6.66669H8V9.50335H11.9467C11.7767 10.42 11.26 11.1967 10.4833 11.7167V13.5567H12.8533C14.24 12.28 15.04 10.4 15.04 8.16669Z"
              fill="#1F73B7"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M7.99996 15.3332C9.97996 15.3332 11.64 14.6766 12.8533 13.5566L10.4833 11.7166C9.82663 12.1566 8.98663 12.4166 7.99996 12.4166C6.08996 12.4166 4.47329 11.1266 3.89662 9.39325H1.44662V11.2932C2.65329 13.6899 5.13329 15.3332 7.99996 15.3332Z"
              fill="#34A853"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M3.89667 9.39339C3.75 8.95339 3.66667 8.48339 3.66667 8.00006C3.66667 7.51673 3.75 7.04673 3.89667 6.60673V4.70673H1.44667C0.950001 5.69673 0.666668 6.81673 0.666668 8.00006C0.666668 9.18339 0.950001 10.3034 1.44667 11.2934L3.89667 9.39339Z"
              fill="#FBBC05"
            />
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M7.99996 3.58335C9.07663 3.58335 10.0433 3.95335 10.8033 4.68002L12.9066 2.57669C11.6366 1.39335 9.97663 0.666687 7.99996 0.666687C5.13329 0.666687 2.65329 2.31002 1.44662 4.70669L3.89662 6.60669C4.47329 4.87335 6.08996 3.58335 7.99996 3.58335Z"
              fill="#EA4335"
            />
          </svg>
          {t('使用谷歌登录')}
        </Button>
        <Button type="button" bg="#07C160" color="#fff" border="#07C160">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12.3827 9.14067C12.5408 9.1386 12.6919 9.07486 12.8037 8.96303C12.9155 8.8512 12.9793 8.70013 12.9813 8.542C12.9813 8.21 12.7153 7.94333 12.3827 7.94333C12.05 7.94333 11.784 8.21 11.784 8.542C11.784 8.87533 12.0507 9.14067 12.3827 9.14067ZM9.43267 9.14067C9.5908 9.1386 9.74187 9.07486 9.8537 8.96303C9.96552 8.8512 10.0293 8.70013 10.0313 8.542C10.0313 8.21 9.76467 7.94333 9.43267 7.94333C9.09933 7.94333 8.834 8.21 8.834 8.542C8.834 8.87533 9.1 9.14067 9.43267 9.14067ZM13.8107 12.5007C13.768 12.5244 13.7338 12.5611 13.7132 12.6054C13.6926 12.6497 13.6866 12.6994 13.696 12.7473C13.696 12.7793 13.696 12.812 13.7127 12.8453C13.778 13.1233 13.9087 13.566 13.9087 13.5827C13.9087 13.6313 13.9253 13.664 13.9253 13.6973C13.9253 13.7167 13.9215 13.7358 13.9141 13.7536C13.9067 13.7715 13.8958 13.7877 13.8821 13.8013C13.8685 13.8149 13.8522 13.8257 13.8343 13.833C13.8165 13.8404 13.7973 13.8441 13.778 13.844C13.7447 13.844 13.7287 13.828 13.696 13.812L12.73 13.2547C12.6595 13.2158 12.5811 13.1935 12.5007 13.1893C12.452 13.1893 12.4027 13.1893 12.37 13.2053C11.9113 13.3367 11.4367 13.402 10.9293 13.402C8.48933 13.402 6.52467 11.764 6.52467 9.732C6.52467 7.70067 8.48933 6.062 10.9293 6.062C13.3687 6.062 15.3333 7.70067 15.3333 9.732C15.3333 10.83 14.744 11.8293 13.8107 12.5013V12.5007ZM11.1153 5.39933C11.0531 5.39727 10.9909 5.39615 10.9287 5.396C8.146 5.396 5.858 7.30267 5.858 9.73267C5.858 10.102 5.91133 10.4593 6.01 10.7993H5.95067C5.36817 10.7935 4.78898 10.711 4.228 10.554C4.17867 10.5373 4.12933 10.5373 4.08 10.5373C3.98148 10.5394 3.88529 10.5677 3.80133 10.6193L2.636 11.2893C2.60267 11.306 2.57 11.3227 2.53733 11.3227C2.48976 11.3221 2.44427 11.303 2.41063 11.2694C2.37699 11.2357 2.35785 11.1902 2.35733 11.1427C2.35733 11.0933 2.37333 11.0607 2.39 11.0113C2.406 10.9953 2.554 10.4553 2.636 10.1287C2.636 10.0953 2.652 10.0467 2.652 10.014C2.65182 9.95685 2.63843 9.90052 2.61287 9.8494C2.58731 9.79828 2.55028 9.75377 2.50467 9.71933C1.372 8.91733 0.666668 7.724 0.666668 6.39867C0.666668 3.96333 3.04667 2 5.96667 2C8.47667 2 10.5867 3.446 11.1153 5.39867V5.39933ZM7.67933 5.678C8.06133 5.678 8.36333 5.36 8.36333 4.994C8.36333 4.612 8.06133 4.31 7.67933 4.31C7.29733 4.31 6.99533 4.612 6.99533 4.994C6.99533 5.376 7.29733 5.678 7.67933 5.678ZM4.17267 5.678C4.55467 5.678 4.85733 5.36 4.85733 4.994C4.85733 4.612 4.55467 4.31 4.17267 4.31C3.79133 4.31 3.48867 4.612 3.48867 4.994C3.48867 5.376 3.79133 5.678 4.17267 5.678Z"
              fill="white"
            />
          </svg>
          {t('使用微信登录')}
        </Button>
      </div>
    </div>
  );
};

export default CardLogin;
