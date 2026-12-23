import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
    captchaQuestion: string;
};

export default function Login({
    status,
    canResetPassword,
    captchaQuestion,
}: Props) {
    return (
        <>
            <Head title="Masuk | Sistem Absensi SMKS Al-Madani" />

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                resetOnError={['captcha_answer']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-4">
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
                                >
                                    NIS atau Email
                                </Label>
                                <Input
                                    id="email"
                                    type="text"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="username"
                                    placeholder="Masukkan NIS atau Email"
                                    className="h-11 bg-slate-50 dark:bg-slate-800"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="password"
                                    className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
                                >
                                    Password
                                </Label>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Masukkan password"
                                    className="h-11 bg-slate-50 dark:bg-slate-800"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="captcha_answer"
                                    className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
                                >
                                    Verifikasi Captcha
                                </Label>
                                <div className="flex items-center gap-3">
                                    <span className="inline-flex h-11 shrink-0 items-center rounded-md border border-slate-200 bg-slate-100 px-3 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        {captchaQuestion}
                                    </span>
                                    <Input
                                        id="captcha_answer"
                                        type="text"
                                        name="captcha_answer"
                                        required
                                        inputMode="numeric"
                                        autoComplete="off"
                                        tabIndex={3}
                                        placeholder="Jawaban"
                                        className="h-11 w-28 bg-slate-50 text-center dark:bg-slate-800"
                                    />
                                </div>
                                <InputError message={errors.captcha_answer} />
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center space-x-2.5">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        tabIndex={4}
                                    />
                                    <Label
                                        htmlFor="remember"
                                        className="text-xs text-slate-600 dark:text-slate-300"
                                    >
                                        Ingat sesi masuk saya
                                    </Label>
                                </div>

                                {canResetPassword && (
                                    <TextLink
                                        href={request()}
                                        className="text-xs font-medium text-[#2563eb]"
                                        tabIndex={6}
                                    >
                                        Lupa Password?
                                    </TextLink>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="mt-2 h-11 w-full bg-gradient-to-r from-[#37517e] to-[#2563eb] font-semibold tracking-wide text-white hover:opacity-95"
                                tabIndex={5}
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Masuk
                            </Button>
                        </div>
                    </>
                )}
            </Form>

            {status && (
                <div className="mt-4 text-center text-sm font-medium text-emerald-600">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Masuk Portal Absensi',
    description: 'Silakan masuk ke akun Sistem Absensi SMKS Al-Madani',
};
