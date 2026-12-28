import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Password | Portal Absensi SMKS Al-Madani" />

            {status && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs font-medium text-emerald-700 sm:text-sm dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {status}
                </div>
            )}

            <div className="space-y-5">
                <Form {...email.form()}>
                    {({ processing, errors }) => (
                        <div className="grid gap-4">
                            <div className="grid gap-1.5">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-semibold tracking-wider text-slate-500 uppercase"
                                >
                                    Alamat Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoComplete="email"
                                    autoFocus
                                    placeholder="nama@smkalmadani.sch.id"
                                    className="h-11 bg-slate-50 dark:bg-slate-800"
                                />

                                <InputError message={errors.email} />
                            </div>

                            <div className="pt-1">
                                <Button
                                    type="submit"
                                    className="h-11 w-full bg-gradient-to-r from-[#37517e] to-[#2563eb] font-semibold tracking-wide text-white hover:opacity-95"
                                    disabled={processing}
                                    data-test="email-password-reset-link-button"
                                >
                                    {processing && <Spinner />}
                                    Kirim Tautan Reset Password
                                </Button>
                            </div>
                        </div>
                    )}
                </Form>

                <div className="space-x-1 text-center text-xs text-slate-600 sm:text-sm dark:text-slate-300">
                    <span>Atau kembali ke</span>
                    <TextLink
                        href={login()}
                        className="font-semibold text-[#2563eb]"
                    >
                        halaman masuk
                    </TextLink>
                </div>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Password',
    description:
        'Masukkan alamat email akun Anda untuk menerima tautan reset password',
};
