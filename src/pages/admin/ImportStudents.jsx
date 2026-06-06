import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Upload, FileSpreadsheet, CheckCircle, XCircle, Download } from 'lucide-react';

const ImportStudents = () => {
    const [file, setFile] = useState(null);
    const [classId, setClassId] = useState('');
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        loadClasses();
    }, []);

    const loadClasses = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch('http://localhost:8000/api/v1/admin/classes', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            setClasses(data?.data?.data || []);
        } catch (error) {
            console.error('Erreur:', error);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            const extension = selectedFile.name.split('.').pop().toLowerCase();
            if (extension === 'csv' || extension === 'xlsx' || extension === 'xls') {
                setFile(selectedFile);
                setResult(null);
            } else {
                toast.error('Format non supporté. Utilisez .csv, .xlsx ou .xls');
                e.target.value = '';
            }
        }
    };

    const handleImport = async () => {
        if (!file) {
            toast.error('Veuillez sélectionner un fichier');
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const token = localStorage.getItem('auth_token');
            const formData = new FormData();
            formData.append('file', file);
            if (classId) formData.append('class_id', classId);

            const response = await fetch('http://localhost:8000/api/v1/admin/students/import', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();
            
            if (response.ok && data.success) {
                setResult({
                    success: true,
                    importedCount: data.imported_count || 0,
                    errors: data.errors || []
                });
                toast.success(`${data.imported_count} étudiants importés !`);
                setFile(null);
                document.getElementById('file-input').value = '';
            } else {
                throw new Error(data.message || 'Erreur');
            }
        } catch (error) {
            setResult({
                success: false,
                message: error.message || 'Erreur lors de l\'import',
                errors: []
            });
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadTemplate = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch('http://localhost:8000/api/v1/admin/students/template', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'template_import_etudiants.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Template téléchargé!');
        } catch (error) {
            toast.error('Erreur');
        }
    };

    return (
        <div className="py-6">
            <div className="max-w-3xl mx-auto px-4">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-gray-900">Importer des étudiants</h1>
                    <p className="text-gray-600">Fichiers CSV ou Excel acceptés</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b bg-gradient-to-r from-rose-50 to-purple-50">
                        <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                            <Upload className="w-5 h-5 text-rose-500" />
                            Importer
                        </h2>
                    </div>
                    
                    <div className="p-6">
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Fichier *
                            </label>
                            <input
                                id="file-input"
                                type="file"
                                accept=".csv,.xlsx,.xls"
                                onChange={handleFileChange}
                                className="w-full p-2 border border-gray-300 rounded-lg file:mr-4 file:py-2 file:px-4 file:rounded-l-lg file:border-0 file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                            />
                            {file && (
                                <p className="text-sm text-green-600 mt-1">
                                    ✓ {file.name} ({(file.size / 1024).toFixed(2)} KB)
                                </p>
                            )}
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Classe (optionnelle)
                            </label>
                            <select
                                value={classId}
                                onChange={(e) => setClassId(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-rose-500"
                            >
                                <option value="">-- Sélectionner une classe --</option>
                                {classes.map(cls => (
                                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                                ))}
                            </select>
                        </div>

                        <button
                            onClick={handleImport}
                            disabled={!file || loading}
                            className={`w-full py-2.5 rounded-lg font-medium transition
                                ${!file || loading
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-rose-500 to-purple-600 text-white hover:scale-105'
                                }`}
                        >
                            {loading ? 'Import en cours...' : 'Importer'}
                        </button>
                    </div>
                </div>

                <div className="mt-6 text-center">
                    <button
                        onClick={handleDownloadTemplate}
                        className="text-rose-500 hover:text-rose-600 text-sm font-medium"
                    >
                        <Download className="w-4 h-4 inline mr-1" />
                        Télécharger le modèle
                    </button>
                </div>

                {result && (
                    <div className={`mt-6 p-4 rounded-lg border ${
                        result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                    }`}>
                        <p className={`font-medium ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                            {result.success 
                                ? `${result.importedCount} étudiant(s) importé(s)`
                                : result.message}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImportStudents;  // ← ASSUREZ-VOUS QUE CETTE LIGNE EXISTE !