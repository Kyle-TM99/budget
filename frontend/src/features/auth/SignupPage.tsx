import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/stores/auth-store';
import { useState } from 'react';

interface FormValues {
  email: string;
  password: string;
  nickname: string;
}

export default function SignupPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const mutation = useMutation({
    mutationFn: authApi.signup,
    onSuccess: (res) => {
      setAuth(res.accessToken, res.user);
      navigate('/');
    },
    onError: (err: Error) => setServerError(err.message),
  });

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">회원가입</h1>
        <p className="text-sm text-slate-500 mb-6">새 가계부 계정을 만드세요.</p>
        <form
          className="space-y-4"
          onSubmit={handleSubmit((v) => {
            setServerError(null);
            mutation.mutate(v);
          })}
        >
          <div>
            <label className="label" htmlFor="email">
              이메일
            </label>
            <input
              id="email"
              type="email"
              className="input"
              {...register('email', { required: '이메일을 입력하세요' })}
            />
            {errors.email && <p className="mt-1 text-xs text-expense">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="nickname">
              닉네임
            </label>
            <input
              id="nickname"
              className="input"
              {...register('nickname', { required: '닉네임을 입력하세요' })}
            />
            {errors.nickname && <p className="mt-1 text-xs text-expense">{errors.nickname.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="password">
              비밀번호 (8자 이상)
            </label>
            <input
              id="password"
              type="password"
              className="input"
              {...register('password', {
                required: '비밀번호를 입력하세요',
                minLength: { value: 8, message: '8자 이상 입력하세요' },
              })}
            />
            {errors.password && <p className="mt-1 text-xs text-expense">{errors.password.message}</p>}
          </div>
          {serverError && <p className="text-sm text-expense">{serverError}</p>}
          <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
            {mutation.isPending ? '가입 중...' : '회원가입'}
          </button>
        </form>
        <p className="mt-6 text-sm text-center text-slate-500">
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
