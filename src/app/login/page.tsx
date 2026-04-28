'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'react-toastify'
import Image from 'next/image'
import { api } from '@/lib/axios'
import Wrapper from '@/layouts/Wrapper'
import HeaderOne from '@/layouts/headers/HeaderOne'
import FooterFour from '@/layouts/footers/FooterFour'
import OpenEye from '@/assets/images/icon/icon_68.svg'

const schema = yup
  .object({
    email: yup.string().email().required(),
    password: yup.string().required(),
  })
  .required()

type FormData = yup.InferType<typeof schema>

export default function LoginPage() {
  const router = useRouter()
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: yupResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setSubmitting(true)
    try {
      const res = await api.post('/api/v1/auth/login', {
        email: data.email,
        password: data.password,
      })
      const payload = res.data?.data as { token?: string; user?: { role: string } }
      if (!payload?.token) {
        toast.error('Invalid response from server')
        return
      }
      localStorage.setItem('access_token', payload.token)
      toast.success('Signed in')
      if (payload.user?.role === 'ADMIN') {
        router.replace('/admin')
      } else {
        router.replace('/dashboard/dashboard-index')
      }
    } catch (e: unknown) {
      const msg =
        typeof e === 'object' && e !== null && 'response' in e
          ? String((e as { response?: { data?: { message?: string } } }).response?.data?.message)
          : 'Login failed'
      toast.error(msg || 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Wrapper>
      <HeaderOne style={true} />
      <div className="container pt-200 pb-150">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-5">
            <div className="bg-white shadow4 border-20 p-40">
              <h3 className="mb-30 text-center">Sign in</h3>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-25">
                  <label className="d-block mb-2">Email</label>
                  <input type="email" className="form-control" {...register('email')} autoComplete="email" />
                  {errors.email && <p className="text-danger small mt-1 m0">{errors.email.message}</p>}
                </div>
                <div className="mb-25 position-relative">
                  <label className="d-block mb-2">Password</label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    className="form-control"
                    {...register('password')}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="btn btn-link position-absolute p-0"
                    style={{ right: 10, top: 38, border: 'none' }}
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    <Image src={OpenEye} alt="" width={20} height={20} />
                  </button>
                  {errors.password && <p className="text-danger small mt-1 m0">{errors.password.message}</p>}
                </div>
                <button type="submit" className="btn-two w-100" disabled={submitting}>
                  {submitting ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
              <p className="text-center mt-30 mb-0">
                <Link href="/listings" className="text-decoration-none">
                  Continue without signing in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <FooterFour />
    </Wrapper>
  )
}
