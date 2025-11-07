'use client';

import { FormEvent, useState } from "react";

const defaultFormData = {
    'Age at enrollment': 19,
    'Gender': 1, 
    'Scholarship holder': 0, 
    'Curricular units 1st sem (grade)': 14.0,
    'Curricular units 1st sem (approved)': 6, 
    'Curricular units 2nd sem (grade)': 13.5,
    'Curricular units 2nd sem (approved)': 6, 
};

type PredictionResult = {
    prediction_code: number;
    prediction_label: string;
    confidence: number;
};

export default function Home() {
    const [formData, setFormData] = useState(defaultFormData);
    const [result, setResult] = useState<PredictionResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: parseFloat(value),
        }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await fetch('http://127.0.0.1:8000/predict', {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Gagal mendapatkan respons dari server');
            }

            const data = await response.json();
            if (data.error) {
                throw new Error(data.error);
            }
            setResult(data); 

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Terjadi error tidak diketahui');
        } finally {
            setIsLoading(false);
        }
    };

    const getResultStyles = (label: string) => {
        switch (label) {
            case 'Graduate':
                return {
                    bg: 'bg-green-50',
                    border: 'border-green-400',
                    text: 'text-green-700',
                };
            case 'Enrolled':
                return {
                    bg: 'bg-blue-50',
                    border: 'border-blue-400',
                    text: 'text-blue-700',
                };
            case 'Dropout':
                return {
                    bg: 'bg-yellow-50', 
                    border: 'border-yellow-400',
                    text: 'text-yellow-700',
                };
            default:
                return { 
                    bg: 'bg-gray-50', 
                    border: 'border-gray-400', 
                    text: 'text-gray-700',
                };
        }
    };

    const resultStyles = result ? getResultStyles(result.prediction_label) : null;

    return (
        <main className="flex min-h-screen flex-col items-center p-6 md:p-12 bg-gray-50">
            <div className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-md">
                <h1 className="text-3xl font-bold mb-2 text-center text-gray-800">
                    Prediksi Status Kelulusan Mahasiswa
                </h1>
                <p className="text-center text-gray-500 mb-6">
                    Menggunakan Model k-NN (k=5) dengan Akurasi ~71.78%
                </p>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label 
                                htmlFor="Age at enrollment" 
                                className="block text-sm font-medium text-gray-700"
                            >
                                Usia saat mendaftar
                            </label>
                            <input 
                                type="number" 
                                name="Age at enrollment"
                                id="Age at enrollment"
                                value={formData['Age at enrollment']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label 
                                htmlFor="Gender"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Jenis Kelamin
                            </label>
                            <select 
                                name="Gender" 
                                id="Gender"
                                value={formData['Gender']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value={1}>Pria</option>
                                <option value={0}>Wanita</option>
                            </select>
                        </div>

                        <div>
                            <label 
                                htmlFor="Scholarship holder"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Penerima Beasiswa
                            </label>
                            <select 
                                name="Scholarship holder" 
                                id="Scholarship holder"
                                value={formData['Scholarship holder']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value={0}>Tidak</option>
                                <option value={1}>Ya</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 p-4 border rounded-md">
                        <h3 className="md:col-span-2 text-lg font-medium text-gray-800">Data Akademik</h3>
                        
                        <div>
                            <label 
                                htmlFor="Curricular units 1st sem (grade)"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Rata-rata Nilai Sem 1
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                name="Curricular units 1st sem (grade)"
                                id="Curricular units 1st sem (grade)"
                                value={formData['Curricular units 1st sem (grade)']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label 
                                htmlFor="Curricular units 1st sem (approved)"
                                className="block text-sm font-medium text-gray-700"
                            >
                                Jumlah SKS Lulus Sem 1
                            </label>
                            <input
                                type="number"
                                step="1"
                                name="Curricular units 1st sem (approved)"
                                id="Curricular units 1st sem (approved)"
                                value={formData['Curricular units 1st sem (approved)']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        
                        <div>
                            <label htmlFor="Curricular units 2nd sem (grade)" className="block text-sm font-medium text-gray-700">
                                Rata-rata Nilai Sem 2
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                name="Curricular units 2nd sem (grade)"
                                id="Curricular units 2nd sem (grade)"
                                value={formData['Curricular units 2nd sem (grade)']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="Curricular units 2nd sem (approved)" className="block text-sm font-medium text-gray-700">
                                Jumlah SKS Lulus Sem 2
                            </label>
                            <input
                                type="number"
                                step="1"
                                name="Curricular units 2nd sem (approved)"
                                id="Curricular units 2nd sem (approved)"
                                value={formData['Curricular units 2nd sem (approved)']}
                                onChange={handleChange}
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
                        >
                            {isLoading ? 'Menganalisis...' : '🚀 Prediksi Status'}
                        </button>
                    </div>
                </form>

                {error && (
                    <div className="mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
                        <strong>Error:</strong> {error}
                    </div>
                )}

                {result && resultStyles && (
                    <div className={`mt-8 p-6 ${resultStyles.bg} ${resultStyles.border} rounded-lg text-center`}>
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">
                            Hasil Prediksi Model:
                        </h2>
                        <p className={`text-5xl font-bold ${resultStyles.text}`}>
                            {result.prediction_label}
                        </p>
                        <p className="text-md text-gray-600 mt-2">
                            Tingkat Keyakinan: {(result.confidence * 100).toFixed(2)}%
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}