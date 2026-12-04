"use client"
import React, { useState } from 'react'
import { Google, EyeFill, EyeSlashFill } from 'react-bootstrap-icons'
import { Logintype } from '../assets/assets'
import { useFormContext, useThemeContext } from '../assets/contexts'
import "../../reacti18"
import { useTranslation } from 'react-i18next'
import { supabase } from '../assets/supabase-client'
import { useRouter } from 'next/navigation'

export default function LoginForm() {
    const { mode } = useThemeContext()
    const { setForm } = useFormContext()
    const [showPassword, setShowPassword] = useState(false)
    const [user, setUser] = useState<Logintype>({ email: "", password: "" })
    const [activeAlert, setActiveAlert] = useState<boolean>(false)
    const { t } = useTranslation()
    const router = useRouter()

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUser(prev => ({ ...prev, [name]: value }));
    }

    const inputStyle = `w-full p-2.5 rounded-xl border outline-none transition-all duration-200 ${
        mode === "light"
            ? "bg-white border-gray-400 text-black focus:border-blue-600"
            : "bg-gray-900 border-gray-700 text-white focus:border-blue-500"
    }`;

    const handleLogin = async () => {
        if (user.email !== "" && user.password !== "") {
            const { error: authError } = await supabase.auth.signInWithPassword({
                email: user.email,
                password: user.password
            })
            if (authError) {
                console.log("login error", authError.message)
                return
            }
            setUser({ email: "", password: "" })
            router.push("/")
        } else {
            setActiveAlert(true)
            setTimeout(() => {
                setActiveAlert(false)
            }, 3000);
        }
    }

    const handleGoogleLogin = async () => {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/`,
                queryParams: {
                    access_type: 'offline',
                    prompt: 'select_account',
                },
            },
        });

        if (error) {
            console.error("Google OAuth error:", error.message);
        }
    };

    return (
        <article className={`p-6 rounded-2xl border-b-4 border-r-4 border-r-blue-600 border-b-blue-600 shadow-2xl transition-all ${
            mode === "light" ? "bg-gray-200 text-black" : "bg-gray-800 text-white"
        } w-11/12 md:w-[450px]`}>

            <h3 className='text-3xl font-black text-blue-500 mb-6 text-center uppercase tracking-tight'>
                {t("register.login.title")}
            </h3>

            <button
                type="button"
                onClick={async (e: React.MouseEvent) => {
                    e.preventDefault()
                    await handleGoogleLogin()
                }}
                className='py-2.5 px-4 w-full flex justify-center text-[16px] font-bold items-center gap-2.5 text-white rounded-xl bg-blue-600 hover:bg-blue-700 transition-all shadow-md cursor-pointer mb-6'
            >
                <Google size={20} /> {t("register.login.google")}
            </button>

            {/* Divider */}
            <div className="relative mb-6 flex items-center">
                <div className="grow border-t border-gray-500/30"></div>
                <span className="shrink mx-4 text-sm opacity-60">{t("register.login.or")}</span>
                <div className="grow border-t border-gray-500/30"></div>
            </div>

            <form className='space-y-4'>
                {/* Email Field */}
                <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold" htmlFor="email">{t("register.login.email")}</label>
                    <input
                        id="email"
                        name="email"
                        value={user.email}
                        onChange={handleChange}
                        className={inputStyle}
                        type="email"
                        placeholder='doctor@venera.com'
                        required
                    />
                </div>

                {/* Password Field */}
                <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-semibold" htmlFor="password">{t("register.login.password")}</label>
                        <a href="#" className="text-xs text-blue-500 hover:underline">{t("register.login.forgot")}</a>
                    </div>
                    <div className="relative w-full">
                        <input
                            id="password"
                            name="password"
                            value={user.password}
                            onChange={handleChange}
                            className={`${inputStyle} pr-10`}
                            type={showPassword ? "text" : "password"}
                            placeholder='••••••••'
                            required
                        />
                        <div
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 cursor-pointer text-blue-500 hover:text-blue-400"
                        >
                            {showPassword ? <EyeSlashFill size={18} /> : <EyeFill size={18} />}
                        </div>
                    </div>
                </div>

                <button
                    onClick={async (e: React.MouseEvent) => {
                        e.preventDefault()
                        await handleLogin()
                    }}
                    type="submit"
                    className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg cursor-pointer"
                >
                    {t("register.login.loginBtn")}
                </button>
            </form>

            <div className="flex mt-6 justify-center flex-col md:flex-row items-center gap-2 text-sm opacity-80">
                <p>{t("register.login.dont")}</p>
                <button
                    type="button"
                    onClick={() => setForm("signup")}
                    className='text-blue-500 font-bold hover:underline cursor-pointer'
                >
                    {t("register.login.create")}
                </button>
            </div>

            <article className={`fixed ${activeAlert ? "top-5" : "-top-full"} transition-all duration-300 left-1/2 w-11/12 md:w-[500px] text-center rounded-2xl border border-red-500 z-50 -translate-x-1/2 p-4 text-lg font-semibold text-red-500 shadow-2xl ${mode === "light" ? "bg-gray-200" : "bg-gray-900"}`}>
                {t("register.alert")}
            </article>
        </article>
    )
}